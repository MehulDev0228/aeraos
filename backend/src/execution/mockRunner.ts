import { AgentDefinition } from '@prisma/client';

export type DecryptedIntegration = {
  providerKey: string;
  accessToken: string;
  refreshToken?: string;
  scopesGranted: string[];
  scopesUsed: string[];
};

export type MemorySnapshot = Record<string, unknown>;

export type MemoryWrite = {
  key: string;
  value: unknown;
};

export type ExecutionContext = {
  userId: string;
  installedAgentId: string;
  executionId: string;
  agentDefinition: AgentDefinition;
  integrations: DecryptedIntegration[];
  memory: Readonly<MemorySnapshot>;
};

// Layer 5/6 runtime: deterministic mock runner.
// It DOES NOT call external APIs or LLMs. It just produces structured output + deterministic memory writes.
export async function runMockExecution(ctx: ExecutionContext): Promise<{ output: any; logs: string[]; memoryWrites: MemoryWrite[] }> {
  const started = new Date().toISOString();

  const logs: string[] = [];
  logs.push(`[${started}] execution.start id=${ctx.executionId}`);
  logs.push(`installedAgentId=${ctx.installedAgentId}`);
  logs.push(`definitionId=${ctx.agentDefinition.id} version=${ctx.agentDefinition.version}`);
  logs.push(`goal=${ctx.agentDefinition.goal}`);

  const toolList = Array.isArray(ctx.agentDefinition.tools) ? ctx.agentDefinition.tools : [];
  logs.push(`tools=${JSON.stringify(toolList)}`);

  // Explicitly show what *could* be used (but we do not use tokens yet).
  logs.push(`integrations.ready=${ctx.integrations.map((i) => `${i.providerKey}(${i.scopesUsed.join(',')})`).join(',') || 'none'}`);

  logs.push(`memory.keys=${Object.keys(ctx.memory).join(',') || 'none'}`);

  // Deterministic output shape.
  const output = {
    execution_id: ctx.executionId,
    agent_definition_id: ctx.agentDefinition.id,
    version: ctx.agentDefinition.version,
    goal: ctx.agentDefinition.goal,
    trigger: 'manual',
    result: {
      message: 'Mock execution completed successfully.',
      tools_declared: toolList,
      integrations_available: ctx.integrations.map((i) => ({
        provider_key: i.providerKey,
        scopes_used: i.scopesUsed
      }))
    }
  };

  // Deterministic memory writes (Layer 6): explicit + structured.
  // Note: runner does NOT write to DB directly; OS persists these at execution completion.
  const memoryWrites: MemoryWrite[] = [
    {
      key: 'last_execution_at',
      value: started
    },
    {
      key: 'last_run_summary',
      value: `Ran ${ctx.agentDefinition.version} with ${ctx.integrations.length} integrations ready.`
    }
  ];

  logs.push('execution.finish status=succeeded');

  return { output, logs, memoryWrites };
}
