import { FastifyPluginAsync } from 'fastify';
import { Prisma } from '@prisma/client';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { badRequest, forbidden } from '../utils/httpErrors.js';
import {
  agentDefinitionCreateSchema,
  agentDefinitionUpdateSchema
} from './agentDefinitionValidation.js';
import { ensureGrantsForInstalledAgent } from '../integrations/resolve.js';
import { resolveActiveDefinition, buildExecutionIntegrations } from '../execution/permissionGate.js';
import { runMockExecution } from '../execution/mockRunner.js';

function toPrismaJson(value: unknown): Prisma.InputJsonValue | Prisma.JsonNullValueInput {
  // Prisma differentiates between JSON null and SQL NULL. We store JSON null when the user passes `null`.
  if (value === null) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
}

export const agentRoutes: FastifyPluginAsync = async (app) => {
  // TASK 2.1 — Marketplace listing (global, published only)
  app.get('/', async () => {
    const agents = await prisma.agentCatalog.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' }
    });

    return {
      agents: agents.map((a) => ({
        id: a.id,
        name: a.name,
        description: a.description,
        category: a.category,
        short_tagline: a.shortTagline,
        required_integrations: a.requiredIntegrations,
        creator_id: a.creatorId,
        version: a.version,
        is_published: a.isPublished,
        created_at: a.createdAt
      }))
    };
  });

  // TASK 2.2 — Agent detail page
  app.get('/:id', async (request, reply) => {
    const id = (request.params as any).id as string | undefined;
    if (!id) throw badRequest('MISSING_ID', 'Missing agent id');

    const agent = await prisma.agentCatalog.findUnique({ where: { id } });
    if (!agent || !agent.isPublished) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Agent not found' } });
    }

    return {
      agent: {
        id: agent.id,
        name: agent.name,
        description: agent.description,
        category: agent.category,
        short_tagline: agent.shortTagline,
        required_integrations: agent.requiredIntegrations,
        creator_id: agent.creatorId,
        version: agent.version,
        is_published: agent.isPublished,
        created_at: agent.createdAt
      }
    };
  });

  // TASK 2.3 — Install agent (auth required)
  app.post('/:id/install', { preHandler: requireAuth }, async (request, reply) => {
    const id = (request.params as any).id as string | undefined;
    if (!id) throw badRequest('MISSING_ID', 'Missing agent id');

    const agent = await prisma.agentCatalog.findUnique({ where: { id } });
    if (!agent || !agent.isPublished) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Agent not found' } });
    }

    // LAYER 2 INVARIANTS:
    // - Installing an agent creates an InstalledAgent row with status=installed (never active/paused at Layer 2).
    // - installedAt is server-controlled (DB default) and immutable (we never update it).
    // - This endpoint MUST NOT execute agents or trigger integrations.
    const installed = await prisma.installedAgent.upsert({
      where: { userId_agentId: { userId: request.auth!.userId, agentId: id } },
      update: {},
      create: {
        userId: request.auth!.userId,
        agentId: id,
        status: 'installed'
      }
    });

    // Defensive assertion (should always hold for newly-created rows at Layer 2).
    // If later layers set status=active/paused, this endpoint remains idempotent and does not mutate status.
    if (installed.status !== 'installed') {
      app.log.warn({ installedAgentId: installed.id, status: installed.status }, 'Non-Layer2 status observed during install');
    }

    // Layer 4: if user already connected required integrations (and granted scopes), create grants now.
    await ensureGrantsForInstalledAgent({
      userId: request.auth!.userId,
      installedAgentId: installed.id,
      agentId: id
    });

    return reply.send({
      installed_agent_id: installed.id,
      status: installed.status,
      installed_at: installed.installedAt
    });
  });

  // =========================
  // LAYER 5 — Execution Engine (v1)
  // =========================

  // TASK 5.1 — Execution entry point (manual only)
  // NOTE: Path is /v1/agents/:installedAgentId/execute (installedAgentId, not AgentCatalog id).
  app.post('/:installedAgentId/execute', { preHandler: requireAuth }, async (request, reply) => {
    const installedAgentId = (request.params as any).installedAgentId as string | undefined;
    if (!installedAgentId) throw badRequest('MISSING_ID', 'Missing installedAgentId');

    const installed = await prisma.installedAgent.findUnique({
      where: { id: installedAgentId },
      include: { agent: true }
    });

    if (!installed || installed.userId !== request.auth!.userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Installed agent not found' } });
    }

    // TASK 5.2 — Resolve active definition (v1: latest by createdAt)
    const activeDef = await resolveActiveDefinition(installed.agentId);

    // TASK 5.5 — Persist execution lifecycle transitions
    const exec = await prisma.agentExecution.create({
      data: {
        installedAgentId: installed.id,
        agentDefinitionId: activeDef.id,
        status: 'pending',
        triggerType: 'manual',
        logs: []
      }
    });

    // Mark running
    await prisma.agentExecution.update({
      where: { id: exec.id },
      data: { status: 'running', startedAt: new Date() }
    });

    try {
      // TASK 5.3 — Permission gate (hard fail)
      const integrations = await buildExecutionIntegrations({
        userId: request.auth!.userId,
        installedAgentId: installed.id,
        agentDefinition: activeDef,
        tokenEncryptionKey: request.server.config.TOKEN_ENCRYPTION_KEY
      });

      // Layer 6: load memory snapshot at execution start (read-only)
      const memoryRows = await prisma.agentMemory.findMany({
        where: { installedAgentId: installed.id },
        orderBy: { key: 'asc' }
      });

      const memorySnapshot: Record<string, unknown> = {};
      for (const row of memoryRows) {
        memorySnapshot[row.key] = row.value;
      }

      // TASK 5.4 — Minimal runtime: deterministic mock runner
      const { output, logs, memoryWrites } = await runMockExecution({
        userId: request.auth!.userId,
        installedAgentId: installed.id,
        executionId: exec.id,
        agentDefinition: activeDef,
        integrations,
        memory: memorySnapshot
      });

      // Layer 6: persist execution completion + memory writes atomically.
      const finished = await prisma.$transaction(async (tx) => {
        const updatedExec = await tx.agentExecution.update({
          where: { id: exec.id },
          data: {
            status: 'succeeded',
            finishedAt: new Date(),
            output: toPrismaJson(output),
            logs: toPrismaJson(logs)
          }
        });

        // Controlled memory writes (only at execution end).
        for (const w of memoryWrites) {
          if (!w || typeof w.key !== 'string' || w.key.trim().length === 0) continue;

          await tx.executionMemoryWrite.create({
            data: {
              executionId: updatedExec.id,
              installedAgentId: installed.id,
              key: w.key,
              value: toPrismaJson(w.value)
            }
          });

          await tx.agentMemory.upsert({
            where: { installedAgentId_key: { installedAgentId: installed.id, key: w.key } },
            update: { value: toPrismaJson(w.value) },
            create: { installedAgentId: installed.id, key: w.key, value: toPrismaJson(w.value) }
          });
        }

        return updatedExec;
      });

      return reply.send({
        execution_id: finished.id,
        status: finished.status
      });
    } catch (e: any) {
      const errMsg = e?.message ? String(e.message) : 'Execution failed';
      const logs = [`execution.failed error=${errMsg}`];

      const failed = await prisma.agentExecution.update({
        where: { id: exec.id },
        data: {
          status: 'failed',
          finishedAt: new Date(),
          error: errMsg,
          logs: toPrismaJson(logs)
        }
      });

      return reply.status(400).send({
        error: {
          code: 'EXECUTION_FAILED',
          message: failed.error
        },
        execution_id: failed.id
      });
    }
  });

  // =========================
  // LAYER 3 — Agent Definition
  // =========================

  // TASK 3.4 — Read APIs (safe): read-only definition lookup
  // Default behavior: return latest definition by createdAt.
  // Optional: ?version=1.0.0 to fetch a specific version.
  app.get('/:id/definition', async (request, reply) => {
    const id = (request.params as any).id as string | undefined;
    if (!id) throw badRequest('MISSING_ID', 'Missing agent id');

    const version = (request.query as any)?.version as string | undefined;

    const agent = await prisma.agentCatalog.findUnique({ where: { id } });
    if (!agent || !agent.isPublished) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Agent not found' } });
    }

    const definition = await prisma.agentDefinition.findFirst({
      where: {
        agentId: id,
        ...(version ? { version } : {})
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!definition) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Definition not found' } });
    }

    return reply.send({
      definition: {
        id: definition.id,
        agent_id: definition.agentId,
        version: definition.version,
        goal: definition.goal,
        triggers: definition.triggers,
        tools: definition.tools,
        constraints: definition.constraints,
        output_schema: definition.outputSchema,
        created_at: definition.createdAt
      }
    });
  });

  // TASK 3.3 — Creator-only access: DEVELOPER role required to create/update definitions.
  // We also enforce agent creator ownership when creatorId is set.
  app.post(
    '/:id/definition',
    { preHandler: [requireAuth, requireRole(['DEVELOPER'])] },
    async (request, reply) => {
      const id = (request.params as any).id as string | undefined;
      if (!id) throw badRequest('MISSING_ID', 'Missing agent id');

      const parsed = agentDefinitionCreateSchema.safeParse(request.body);
      if (!parsed.success) {
        throw badRequest('INVALID_BODY', parsed.error.issues[0]?.message ?? 'Invalid request body');
      }

      const agent = await prisma.agentCatalog.findUnique({ where: { id } });
      if (!agent) {
        return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Agent not found' } });
      }

      if (agent.creatorId && agent.creatorId !== request.auth!.userId) {
        throw forbidden('NOT_CREATOR', 'Only the agent creator can define this agent');
      }

      try {
        const created = await prisma.agentDefinition.create({
          data: {
            agentId: id,
            version: parsed.data.version,
            goal: parsed.data.goal,
            triggers: toPrismaJson(parsed.data.triggers),
            tools: toPrismaJson(parsed.data.tools),
            constraints: toPrismaJson(parsed.data.constraints),
            outputSchema: toPrismaJson(parsed.data.output_schema)
          }
        });

        return reply.send({
          definition: {
            id: created.id,
            agent_id: created.agentId,
            version: created.version,
            goal: created.goal,
            triggers: created.triggers,
            tools: created.tools,
            constraints: created.constraints,
            output_schema: created.outputSchema,
            created_at: created.createdAt
          }
        });
      } catch (e: any) {
        // Unique constraint: (agentId, version)
        if (String(e?.code) === 'P2002') {
          return reply.status(409).send({ error: { code: 'VERSION_EXISTS', message: 'Definition version already exists' } });
        }
        throw e;
      }
    }
  );

  // Update an existing definition (versioned).
  // Note: Layer 3 still does not execute anything; this is purely contract editing.
  app.put(
    '/:id/definition/:version',
    { preHandler: [requireAuth, requireRole(['DEVELOPER'])] },
    async (request, reply) => {
      const id = (request.params as any).id as string | undefined;
      const version = (request.params as any).version as string | undefined;
      if (!id) throw badRequest('MISSING_ID', 'Missing agent id');
      if (!version) throw badRequest('MISSING_VERSION', 'Missing version');

      const parsed = agentDefinitionUpdateSchema.safeParse(request.body);
      if (!parsed.success) {
        throw badRequest('INVALID_BODY', parsed.error.issues[0]?.message ?? 'Invalid request body');
      }

      const agent = await prisma.agentCatalog.findUnique({ where: { id } });
      if (!agent) {
        return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Agent not found' } });
      }

      if (agent.creatorId && agent.creatorId !== request.auth!.userId) {
        throw forbidden('NOT_CREATOR', 'Only the agent creator can edit this agent definition');
      }

      const existing = await prisma.agentDefinition.findFirst({ where: { agentId: id, version } });
      if (!existing) {
        return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Definition not found' } });
      }

      const updated = await prisma.agentDefinition.update({
        where: { id: existing.id },
        data: {
          ...(parsed.data.goal !== undefined ? { goal: parsed.data.goal } : {}),
          ...(parsed.data.triggers !== undefined ? { triggers: toPrismaJson(parsed.data.triggers) } : {}),
          ...(parsed.data.tools !== undefined ? { tools: toPrismaJson(parsed.data.tools) } : {}),
          ...(parsed.data.constraints !== undefined ? { constraints: toPrismaJson(parsed.data.constraints) } : {}),
          ...(parsed.data.output_schema !== undefined ? { outputSchema: toPrismaJson(parsed.data.output_schema) } : {})
        }
      });

      return reply.send({
        definition: {
          id: updated.id,
          agent_id: updated.agentId,
          version: updated.version,
          goal: updated.goal,
          triggers: updated.triggers,
          tools: updated.tools,
          constraints: updated.constraints,
          output_schema: updated.outputSchema,
          created_at: updated.createdAt
        }
      });
    }
  );
};
