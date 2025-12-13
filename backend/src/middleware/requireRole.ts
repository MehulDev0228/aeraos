import { FastifyRequest } from 'fastify';
import { forbidden, unauthorized } from '../utils/httpErrors.js';

export function requireRole(roles: Array<'USER' | 'DEVELOPER'>) {
  return async function (request: FastifyRequest): Promise<void> {
    if (!request.auth) {
      throw unauthorized('MISSING_AUTH', 'Missing auth context');
    }

    if (!request.auth.role) {
      throw forbidden('ROLE_REQUIRED', 'Role selection required');
    }

    if (!roles.includes(request.auth.role)) {
      throw forbidden('INSUFFICIENT_ROLE', 'Insufficient permissions');
    }
  };
}
