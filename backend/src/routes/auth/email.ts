import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../db.js';
import { badRequest } from '../../utils/httpErrors.js';
import { hashMagicToken, randomToken } from '../../utils/crypto.js';
import { sendMagicLink } from '../../utils/email.js';
import { upsertUser, createSessionAndTokens } from './common.js';

const startSchema = z.object({
  email: z.string().email()
});

export const authEmailRoutes: FastifyPluginAsync = async (app) => {
  // Start magic-link flow
  app.post('/start', async (request, reply) => {
    const body = startSchema.safeParse(request.body);
    if (!body.success) {
      throw badRequest('INVALID_BODY', 'Invalid request body');
    }

    const email = body.data.email.toLowerCase();

    const token = randomToken(32);
    const tokenHash = hashMagicToken(token, app.config.REFRESH_TOKEN_PEPPER);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.magicLink.create({
      data: {
        email,
        tokenHash,
        expiresAt
      }
    });

    const baseUrl = `${request.protocol}://${request.hostname}`;
    const link = new URL(`${baseUrl}/v1/auth/email/verify`);
    link.searchParams.set('email', email);
    link.searchParams.set('token', token);

    await sendMagicLink({
      config: app.config,
      toEmail: email,
      link: link.toString()
    });

    // Always return success to avoid leaking which emails exist.
    return reply.send({ ok: true });
  });

  // Verify magic link
  app.get('/verify', async (request, reply) => {
    const q = z
      .object({
        email: z.string().email(),
        token: z.string().min(10)
      })
      .safeParse(request.query);

    if (!q.success) {
      throw badRequest('INVALID_QUERY', 'Invalid query parameters');
    }

    const email = q.data.email.toLowerCase();
    const tokenHash = hashMagicToken(q.data.token, app.config.REFRESH_TOKEN_PEPPER);

    const record = await prisma.magicLink.findFirst({
      where: {
        email,
        tokenHash,
        consumedAt: null
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      return reply.status(401).send({ error: { code: 'INVALID_MAGIC_LINK', message: 'Invalid or expired link' } });
    }

    await prisma.magicLink.update({
      where: { id: record.id },
      data: { consumedAt: new Date() }
    });

    const user = await upsertUser({
      email,
      name: null,
      provider: 'email',
      providerUserId: null
    });

    const session = await createSessionAndTokens({ request, userId: user.id });

    const payload = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      access_token: session.accessToken,
      refresh_token: session.refreshToken,
      role_required: user.role == null
    };

    if (app.config.POST_AUTH_REDIRECT_URL) {
      const url = new URL(app.config.POST_AUTH_REDIRECT_URL);
      url.searchParams.set('access_token', session.accessToken);
      url.searchParams.set('refresh_token', session.refreshToken);
      return reply.redirect(url.toString());
    }

    return reply.send(payload);
  });
};
