import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { AppConfig } from './config.js';
import { HttpError } from './utils/httpErrors.js';
import { healthRoutes } from './routes/health.js';
import { authGoogleRoutes } from './routes/auth/google.js';
import { authGithubRoutes } from './routes/auth/github.js';
import { authEmailRoutes } from './routes/auth/email.js';
import { meRoutes } from './routes/me.js';
import { sessionRoutes } from './routes/sessions.js';
import { agentRoutes } from './routes/agents.js';
import { integrationRoutes } from './routes/integrations.js';
import { executionRoutes } from './routes/executions.js';
import { syncIntegrationProviders } from './integrations/sync.js';

export async function buildServer(config: AppConfig): Promise<FastifyInstance> {
  const app = Fastify({
    logger: true
  });

  // Expose config (for route modules)
  app.decorate('config', config);

  app.setErrorHandler((err: any, _request, reply) => {
    if (err instanceof HttpError) {
      return reply.status(err.statusCode).send({
        error: {
          code: err.code,
          message: err.message
        }
      });
    }

    app.log.error(err);
    return reply.status(500).send({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error'
      }
    });
  });

  await app.register(cors, {
    origin: (origin, cb) => {
      // Allow non-browser clients (no Origin header)
      if (!origin) return cb(null, true);
      if (config.CORS_ORIGIN_LIST.length === 0) return cb(null, true);
      if (config.CORS_ORIGIN_LIST.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'), false);
    },
    credentials: true
  });

  // Sync platform-owned integration provider registry (Layer 4)
  await syncIntegrationProviders();

  // Routes
  await app.register(healthRoutes, { prefix: '/health' });

  await app.register(authGoogleRoutes, { prefix: '/v1/auth/google' });
  await app.register(authGithubRoutes, { prefix: '/v1/auth/github' });
  await app.register(authEmailRoutes, { prefix: '/v1/auth/email' });

  await app.register(meRoutes, { prefix: '/v1/me' });
  await app.register(sessionRoutes, { prefix: '/v1/sessions' });
  await app.register(agentRoutes, { prefix: '/v1/agents' });
  await app.register(integrationRoutes, { prefix: '/v1/integrations' });
  await app.register(executionRoutes, { prefix: '/v1/executions' });

  return app;
}

declare module 'fastify' {
  interface FastifyInstance {
    config: AppConfig;
  }
}
