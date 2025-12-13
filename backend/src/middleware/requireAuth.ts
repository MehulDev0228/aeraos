import { FastifyRequest } from 'fastify';
import { prisma } from '../db.js';
import { unauthorized } from '../utils/httpErrors.js';
import { verifyAccessToken } from '../utils/tokens.js';

export interface AuthContext {
  userId: string;
  sessionId: string;
  role: 'USER' | 'DEVELOPER' | null;
}

export async function requireAuth(request: FastifyRequest): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw unauthorized('MISSING_AUTH', 'Missing Authorization header');
  }

  const token = authHeader.slice('Bearer '.length);

  let claims: { sub: string; sid: string };
  try {
    claims = await verifyAccessToken({ token, secret: request.server.config.ACCESS_TOKEN_SECRET });
  } catch {
    throw unauthorized('INVALID_TOKEN', 'Invalid access token');
  }

  const session = await prisma.session.findUnique({ where: { id: claims.sid } });
  if (!session || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
    throw unauthorized('INVALID_SESSION', 'Session expired');
  }

  const user = await prisma.user.findUnique({ where: { id: claims.sub } });
  if (!user) {
    throw unauthorized('INVALID_USER', 'User not found');
  }

  request.auth = {
    userId: user.id,
    sessionId: session.id,
    role: user.role ?? null
  };
}

declare module 'fastify' {
  interface FastifyRequest {
    auth?: AuthContext;
  }
}
