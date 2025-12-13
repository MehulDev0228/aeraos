import { FastifyRequest } from 'fastify';
import { prisma } from '../../db.js';
import { hashRefreshToken, randomToken } from '../../utils/crypto.js';
import { signAccessToken } from '../../utils/tokens.js';

export type AuthProvider = 'google' | 'github' | 'email';

export async function upsertUser(params: {
  email: string;
  name?: string | null;
  provider: AuthProvider;
  providerUserId?: string | null;
}) {
  const now = new Date();

  const existing = await prisma.user.findUnique({ where: { email: params.email } });
  if (existing) {
    return await prisma.user.update({
      where: { id: existing.id },
      data: {
        name: params.name ?? existing.name,
        authProvider: params.provider,
        providerUserId: params.providerUserId ?? existing.providerUserId,
        lastLogin: now
      }
    });
  }

  return await prisma.user.create({
    data: {
      email: params.email,
      name: params.name ?? null,
      authProvider: params.provider,
      providerUserId: params.providerUserId ?? null,
      createdAt: now,
      lastLogin: now
    }
  });
}

export async function createSessionAndTokens(params: {
  request: FastifyRequest;
  userId: string;
}) {
  const config = params.request.server.config;

  const refreshToken = randomToken(32);
  const refreshTokenHash = hashRefreshToken(refreshToken, config.REFRESH_TOKEN_PEPPER);

  const expiresAt = new Date(Date.now() + config.REFRESH_TOKEN_TTL_SECONDS * 1000);

  const session = await prisma.session.create({
    data: {
      userId: params.userId,
      refreshTokenHash,
      expiresAt,
      ip: params.request.ip,
      userAgent: params.request.headers['user-agent']
    }
  });

  const accessToken = await signAccessToken({
    userId: params.userId,
    sessionId: session.id,
    secret: config.ACCESS_TOKEN_SECRET,
    ttlSeconds: config.ACCESS_TOKEN_TTL_SECONDS
  });

  return {
    accessToken,
    refreshToken,
    sessionId: session.id,
    refreshExpiresAt: expiresAt
  };
}
