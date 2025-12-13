import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { badRequest, unauthorized } from '../utils/httpErrors.js';
import { hashRefreshToken, randomToken } from '../utils/crypto.js';
import { signAccessToken } from '../utils/tokens.js';

export const sessionRoutes: FastifyPluginAsync = async (app) => {
  // Refresh: exchange refresh token for a new access token + rotated refresh token
  app.post('/refresh', async (request, reply) => {
    const parsed = z
      .object({
        refresh_token: z.string().min(10)
      })
      .safeParse(request.body);

    if (!parsed.success) {
      throw badRequest('INVALID_BODY', 'Invalid request body');
    }

    const refreshTokenHash = hashRefreshToken(parsed.data.refresh_token, app.config.REFRESH_TOKEN_PEPPER);

    const session = await prisma.session.findFirst({
      where: {
        refreshTokenHash,
        revokedAt: null
      }
    });

    if (!session || session.expiresAt.getTime() < Date.now()) {
      throw unauthorized('INVALID_REFRESH', 'Invalid refresh token');
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) {
      throw unauthorized('INVALID_USER', 'User not found');
    }

    // Rotate refresh token
    const newRefreshToken = randomToken(32);
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken, app.config.REFRESH_TOKEN_PEPPER);
    const newExpiresAt = new Date(Date.now() + app.config.REFRESH_TOKEN_TTL_SECONDS * 1000);

    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: newRefreshTokenHash,
        expiresAt: newExpiresAt
      }
    });

    const accessToken = await signAccessToken({
      userId: user.id,
      sessionId: session.id,
      secret: app.config.ACCESS_TOKEN_SECRET,
      ttlSeconds: app.config.ACCESS_TOKEN_TTL_SECONDS
    });

    return reply.send({
      access_token: accessToken,
      refresh_token: newRefreshToken,
      role_required: user.role == null
    });
  });

  // Logout current session
  app.post('/logout', { preHandler: requireAuth }, async (request) => {
    await prisma.session.update({
      where: { id: request.auth!.sessionId },
      data: { revokedAt: new Date() }
    });

    return { ok: true };
  });
};
