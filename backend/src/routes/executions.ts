import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { badRequest } from '../utils/httpErrors.js';

export const executionRoutes: FastifyPluginAsync = async (app) => {
  // TASK 5.6 — Execution details (must be owned by authenticated user)
  app.get('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const id = (request.params as any).id as string | undefined;
    if (!id) throw badRequest('MISSING_ID', 'Missing execution id');

    const execution = await prisma.agentExecution.findUnique({
      where: { id },
      include: {
        installedAgent: { include: { agent: true } },
        agentDefinition: true
      }
    });

    if (!execution || execution.installedAgent.userId !== request.auth!.userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Execution not found' } });
    }

    return reply.send({
      execution: {
        id: execution.id,
        installed_agent_id: execution.installedAgentId,
        agent_id: execution.installedAgent.agentId,
        agent_definition_id: execution.agentDefinitionId,
        status: execution.status,
        trigger_type: execution.triggerType,
        started_at: execution.startedAt,
        finished_at: execution.finishedAt,
        error: execution.error,
        output: execution.output,
        logs: execution.logs,
        agent: {
          id: execution.installedAgent.agent.id,
          name: execution.installedAgent.agent.name
        },
        definition: {
          id: execution.agentDefinition.id,
          version: execution.agentDefinition.version,
          goal: execution.agentDefinition.goal
        }
      }
    });
  });

  // TASK 6.5 — Memory writes for a specific execution (ownership enforced)
  app.get('/:id/memory-writes', { preHandler: requireAuth }, async (request, reply) => {
    const id = (request.params as any).id as string | undefined;
    if (!id) throw badRequest('MISSING_ID', 'Missing execution id');

    const execution = await prisma.agentExecution.findUnique({
      where: { id },
      include: { installedAgent: true }
    });

    if (!execution || execution.installedAgent.userId !== request.auth!.userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Execution not found' } });
    }

    const writes = await prisma.executionMemoryWrite.findMany({
      where: { executionId: id },
      orderBy: { writtenAt: 'asc' }
    });

    return reply.send({
      execution_id: id,
      installed_agent_id: execution.installedAgentId,
      memory_writes: writes.map((w) => ({
        id: w.id,
        key: w.key,
        value: w.value,
        written_at: w.writtenAt
      }))
    });
  });
};
