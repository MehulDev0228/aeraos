import { prisma } from '../db.js';
import { decryptToken } from '../utils/encryption.js';
import { badRequest, forbidden } from '../utils/httpErrors.js';
import { extractTools, requiredScopesByProvider } from '../integrations/resolve.js';
import { AgentDefinition } from '@prisma/client';

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x) => typeof x === 'string') as string[];
}

export async function resolveActiveDefinition(agentId: string): Promise<AgentDefinition> {
  const def = await prisma.agentDefinition.findFirst({
    where: { agentId },
    orderBy: { createdAt: 'desc' }
  });

  if (!def) {
    throw badRequest('MISSING_DEFINITION', 'Agent has no definition');
  }

  return def;
}

export async function buildExecutionIntegrations(params: {
  userId: string;
  installedAgentId: string;
  agentDefinition: AgentDefinition;
  tokenEncryptionKey: string;
}): Promise<
  Array<{
    providerKey: string;
    accessToken: string;
    refreshToken?: string;
    scopesGranted: string[];
    scopesUsed: string[];
  }>
> {
  const tools = extractTools(params.agentDefinition.tools);
  const requiredScopes = requiredScopesByProvider(tools);
  const providerKeys = Object.keys(requiredScopes);

  if (providerKeys.length === 0) {
    return [];
  }

  // Grants are per installed agent.
  const grants = await prisma.agentIntegrationGrant.findMany({
    where: {
      installedAgentId: params.installedAgentId,
      providerKey: { in: providerKeys }
    }
  });

  // UserIntegrations are per user.
  const userIntegrations = await prisma.userIntegration.findMany({
    where: {
      userId: params.userId,
      providerKey: { in: providerKeys }
    },
    include: {
      provider: true
    }
  });

  // HARD FAIL rules:
  // - every required provider must have a grant
  // - every required provider must have a user integration and it must not be revoked
  // - grant.scopesUsed must include required scopes
  // - grant.scopesUsed must be subset of userIntegration.scopesGranted
  const integrations: Array<{
    providerKey: string;
    accessToken: string;
    refreshToken?: string;
    scopesGranted: string[];
    scopesUsed: string[];
  }> = [];

  for (const pk of providerKeys) {
    const reqScopes = (requiredScopes as any)[pk] as string[];

    const grant = grants.find((g) => g.providerKey === pk);
    if (!grant) {
      throw forbidden('MISSING_GRANT', `Missing integration grant for provider: ${pk}`);
    }

    const ui = userIntegrations.find((u) => u.providerKey === pk);
    if (!ui) {
      throw forbidden('MISSING_INTEGRATION', `User has not connected provider: ${pk}`);
    }

    if (ui.revokedAt) {
      throw forbidden('INTEGRATION_REVOKED', `Integration revoked for provider: ${pk}`);
    }

    const scopesUsed = asStringArray(grant.scopesUsed);
    const scopesGranted = asStringArray(ui.scopesGranted);

    const hasAllRequired = reqScopes.every((s) => scopesUsed.includes(s));
    if (!hasAllRequired) {
      throw forbidden('SCOPE_MISMATCH', `Grant does not include all required scopes for provider: ${pk}`);
    }

    const usedWithinGranted = scopesUsed.every((s) => scopesGranted.includes(s));
    if (!usedWithinGranted) {
      throw forbidden('SCOPE_MISMATCH', `Grant scopes exceed user granted scopes for provider: ${pk}`);
    }

    const accessToken = decryptToken(ui.accessTokenEnc, params.tokenEncryptionKey);
    const refreshToken = ui.refreshTokenEnc ? decryptToken(ui.refreshTokenEnc, params.tokenEncryptionKey) : undefined;

    integrations.push({
      providerKey: pk,
      accessToken,
      refreshToken,
      scopesGranted,
      scopesUsed
    });
  }

  return integrations;
}
