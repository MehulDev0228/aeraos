import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { badRequest } from '../utils/httpErrors.js';
import { getLatestDefinitionTools, requiredScopesByProvider } from '../integrations/resolve.js';

export const meRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', { preHandler: requireAuth }, async (request) => {
    const user = await prisma.user.findUnique({ where: { id: request.auth!.userId } });
    if (!user) {
      return { user: null };
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        auth_provider: user.authProvider,
        created_at: user.createdAt,
        last_login: user.lastLogin
      }
    };
  });

  // Role selection (critical): set once after first login
  app.post(
    '/role',
    { preHandler: requireAuth },
    async (request, reply) => {
      const parsed = z
        .object({
          role: z.enum(['USER', 'DEVELOPER'])
        })
        .safeParse(request.body);

      if (!parsed.success) {
        throw badRequest('INVALID_BODY', 'Invalid request body');
      }

      const user = await prisma.user.findUnique({ where: { id: request.auth!.userId } });
      if (!user) {
        return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'User not found' } });
      }

      if (user.role && user.role !== parsed.data.role) {
        throw badRequest('ROLE_ALREADY_SET', 'Role already set for this user');
      }

      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { role: parsed.data.role }
      });

      request.auth!.role = updated.role;

      return {
        user: {
          id: updated.id,
          email: updated.email,
          name: updated.name,
          role: updated.role
        }
      };
    }
  );

  // TASK 2.4 — My installed agents (user-owned only)
  app.get('/agents', { preHandler: requireAuth }, async (request) => {
    const installed = await prisma.installedAgent.findMany({
      where: { userId: request.auth!.userId },
      orderBy: { installedAt: 'desc' },
      include: { agent: true }
    });

    return {
      installed_agents: installed.map((ia) => ({
        installed_agent_id: ia.id,
        status: ia.status,
        installed_at: ia.installedAt,
        agent: {
          id: ia.agent.id,
          name: ia.agent.name,
          description: ia.agent.description,
          category: ia.agent.category,
          short_tagline: ia.agent.shortTagline,
          required_integrations: ia.agent.requiredIntegrations,
          creator_id: ia.agent.creatorId,
          version: ia.agent.version,
          is_published: ia.agent.isPublished,
          created_at: ia.agent.createdAt
        }
      }))
    };
  });

  // TASK 4.3 — List user connected integrations
  app.get('/integrations', { preHandler: requireAuth }, async (request) => {
    const integrations = await prisma.userIntegration.findMany({
      where: { userId: request.auth!.userId, revokedAt: null },
      orderBy: { connectedAt: 'desc' },
      include: { provider: true }
    });

    return {
      integrations: integrations.map((i) => ({
        provider_key: i.providerKey,
        display_name: i.provider.displayName,
        oauth_type: i.provider.oauthType,
        scopes_granted: i.scopesGranted,
        connected_at: i.connectedAt,
        revoked_at: i.revokedAt
      }))
    };
  });

  // TASK 4.5 — Determine integrations required/connected/granted for a specific installed agent
  app.get('/agents/:installedAgentId/integrations', { preHandler: requireAuth }, async (request, reply) => {
    const installedAgentId = (request.params as any).installedAgentId as string | undefined;
    if (!installedAgentId) {
      throw badRequest('MISSING_ID', 'Missing installedAgentId');
    }

    const installed = await prisma.installedAgent.findUnique({
      where: { id: installedAgentId },
      include: { agent: true, integrationGrants: true }
    });

    if (!installed || installed.userId !== request.auth!.userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Installed agent not found' } });
    }

    const tools = await getLatestDefinitionTools(installed.agentId);
    const required = requiredScopesByProvider(tools);
    const providerKeys = Object.keys(required);

    const userIntegrations = providerKeys.length
      ? await prisma.userIntegration.findMany({
          where: {
            userId: request.auth!.userId,
            revokedAt: null,
            providerKey: { in: providerKeys }
          },
          include: { provider: true }
        })
      : [];

    return {
      installed_agent_id: installed.id,
      agent_id: installed.agentId,
      required_integrations: providerKeys.map((pk) => {
        const reqScopes = (required as any)[pk] as string[];
        const ui = userIntegrations.find((x) => x.providerKey === pk);
        const grantedScopes = Array.isArray(ui?.scopesGranted) ? (ui!.scopesGranted as any[]).filter((s) => typeof s === 'string') : [];
        const missingScopes = reqScopes.filter((s) => !grantedScopes.includes(s));
        const grant = installed.integrationGrants.find((g) => g.providerKey === pk);

        return {
          provider_key: pk,
          display_name: ui?.provider.displayName ?? null,
          required_scopes: reqScopes,
          connected: Boolean(ui),
          missing_scopes: missingScopes,
          granted_to_agent: Boolean(grant),
          scopes_used_by_agent: grant?.scopesUsed ?? []
        };
      })
    };
  });

  // TASK 5.6 — Execution history for the current user
  app.get('/executions', { preHandler: requireAuth }, async (request) => {
    const executions = await prisma.agentExecution.findMany({
      where: {
        installedAgent: {
          userId: request.auth!.userId
        }
      },
      orderBy: { startedAt: 'desc' },
      include: {
        installedAgent: { include: { agent: true } },
        agentDefinition: true
      }
    });

    return {
      executions: executions.map((e) => ({
        id: e.id,
        status: e.status,
        trigger_type: e.triggerType,
        started_at: e.startedAt,
        finished_at: e.finishedAt,
        error: e.error,
        installed_agent_id: e.installedAgentId,
        agent_id: e.installedAgent.agentId,
        agent_name: e.installedAgent.agent.name,
        agent_definition_id: e.agentDefinitionId,
        agent_definition_version: e.agentDefinition.version
      }))
    };
  });

  // TASK 6.5 — Read-only agent memory (ownership enforced)
  app.get('/agents/:installedAgentId/memory', { preHandler: requireAuth }, async (request, reply) => {
    const installedAgentId = (request.params as any).installedAgentId as string | undefined;
    if (!installedAgentId) {
      throw badRequest('MISSING_ID', 'Missing installedAgentId');
    }

    const installed = await prisma.installedAgent.findUnique({ where: { id: installedAgentId } });
    if (!installed || installed.userId !== request.auth!.userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Installed agent not found' } });
    }

    const memory = await prisma.agentMemory.findMany({
      where: { installedAgentId },
      orderBy: { key: 'asc' }
    });

    return {
      installed_agent_id: installedAgentId,
      memory: memory.map((m) => ({
        key: m.key,
        value: m.value,
        created_at: m.createdAt,
        updated_at: m.updatedAt
      }))
    };
  });
};
