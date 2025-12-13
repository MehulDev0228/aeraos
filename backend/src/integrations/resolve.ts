import { prisma } from '../db.js';
import { scopesForTool, ProviderKey, providerFromTool } from './registry.js';

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

export function extractTools(toolsJson: unknown): string[] {
  if (!Array.isArray(toolsJson)) return [];
  return toolsJson.filter((t) => typeof t === 'string') as string[];
}

export function requiredProvidersFromTools(tools: string[]): ProviderKey[] {
  const providers = tools
    .map((t) => providerFromTool(t))
    .filter(Boolean) as ProviderKey[];
  return Array.from(new Set(providers));
}

export function requiredScopesByProvider(tools: string[]): Record<ProviderKey, string[]> {
  const out: Partial<Record<ProviderKey, string[]>> = {};

  for (const tool of tools) {
    const resolved = scopesForTool(tool);
    if (!resolved) continue;
    out[resolved.provider] = uniq([...(out[resolved.provider] ?? []), ...resolved.scopes]);
  }

  return out as Record<ProviderKey, string[]>;
}

export async function getLatestDefinitionTools(agentId: string): Promise<string[]> {
  const def = await prisma.agentDefinition.findFirst({
    where: { agentId },
    orderBy: { createdAt: 'desc' }
  });

  if (!def) return [];
  return extractTools(def.tools);
}

export async function ensureGrantsForInstalledAgent(params: {
  userId: string;
  installedAgentId: string;
  agentId: string;
}): Promise<void> {
  const tools = await getLatestDefinitionTools(params.agentId);
  const scopesByProvider = requiredScopesByProvider(tools);

  const providers = Object.keys(scopesByProvider) as ProviderKey[];
  if (providers.length === 0) return;

  const integrations = await prisma.userIntegration.findMany({
    where: {
      userId: params.userId,
      revokedAt: null,
      providerKey: { in: providers }
    }
  });

  for (const providerKey of providers) {
    const requiredScopes = scopesByProvider[providerKey] ?? [];
    if (requiredScopes.length === 0) continue;

    const ui = integrations.find((i) => i.providerKey === providerKey);
    if (!ui) continue;

    const grantedScopes = Array.isArray(ui.scopesGranted) ? (ui.scopesGranted as any[]).filter((s) => typeof s === 'string') : [];
    const hasAll = requiredScopes.every((s) => grantedScopes.includes(s));
    if (!hasAll) continue;

    await prisma.agentIntegrationGrant.upsert({
      where: { installedAgentId_providerKey: { installedAgentId: params.installedAgentId, providerKey } },
      update: {
        scopesUsed: requiredScopes
      },
      create: {
        installedAgentId: params.installedAgentId,
        providerKey,
        scopesUsed: requiredScopes
      }
    });
  }
}
