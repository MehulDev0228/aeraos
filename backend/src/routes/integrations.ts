import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { badRequest } from '../utils/httpErrors.js';
import { encryptToken } from '../utils/encryption.js';
import { INTEGRATION_PROVIDERS, ProviderKey } from '../integrations/registry.js';
import { getLatestDefinitionTools, requiredScopesByProvider, ensureGrantsForInstalledAgent } from '../integrations/resolve.js';

const connectBodySchema = z
  .object({
    installed_agent_id: z.string().optional()
  })
  .optional();

type IntegrationState = {
  userId: string;
  providerKey: ProviderKey;
  scopesRequested: string[];
  installedAgentId?: string;
};

async function signState(params: { secret: string; state: IntegrationState }): Promise<string> {
  const key = new TextEncoder().encode(params.secret);
  return await new SignJWT({
    providerKey: params.state.providerKey,
    scopesRequested: params.state.scopesRequested,
    installedAgentId: params.state.installedAgentId ?? null
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(params.state.userId)
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(key);
}

async function verifyState(params: { secret: string; token: string }): Promise<IntegrationState> {
  const key = new TextEncoder().encode(params.secret);
  const res = await jwtVerify(params.token, key, { algorithms: ['HS256'] });

  const userId = res.payload.sub;
  const providerKey = res.payload.providerKey as any;
  const scopesRequested = res.payload.scopesRequested as any;
  const installedAgentId = res.payload.installedAgentId as any;

  if (!userId) throw new Error('Missing sub');
  if (!providerKey) throw new Error('Missing providerKey');

  return {
    userId,
    providerKey,
    scopesRequested: Array.isArray(scopesRequested) ? scopesRequested.filter((s) => typeof s === 'string') : [],
    installedAgentId: typeof installedAgentId === 'string' ? installedAgentId : undefined
  };
}

function getProviderSpec(key: string): ProviderKey {
  const found = INTEGRATION_PROVIDERS.find((p) => p.key === key);
  if (!found) {
    throw badRequest('UNKNOWN_PROVIDER', 'Unknown integration provider');
  }
  return found.key;
}

function intersect(a: string[], b: string[]) {
  const bs = new Set(b);
  return Array.from(new Set(a.filter((x) => bs.has(x))));
}

export const integrationRoutes: FastifyPluginAsync = async (app) => {
  // TASK 4.1 — Integration registry (DB-backed but synced from config)
  app.get('/', async () => {
    const providers = await prisma.integrationProvider.findMany({ orderBy: { key: 'asc' } });
    return {
      providers: providers.map((p) => ({
        key: p.key,
        display_name: p.displayName,
        oauth_type: p.oauthType,
        scopes_supported: p.scopes,
        created_at: p.createdAt
      }))
    };
  });

  // TASK 4.3 — User connects integration (OAuth handshake only)
  // We keep it POST so frontend can include Authorization header.
  app.post('/:provider/connect', { preHandler: requireAuth }, async (request, reply) => {
    const providerKey = getProviderSpec((request.params as any).provider);
    const provider = INTEGRATION_PROVIDERS.find((p) => p.key === providerKey)!;

    const parsedBody = connectBodySchema?.safeParse(request.body);
    if (parsedBody && !parsedBody.success) {
      throw badRequest('INVALID_BODY', 'Invalid request body');
    }

    let scopesRequested: string[] = [];

    // If called in the context of an installed agent, request only what it declared.
    const installedAgentId = parsedBody?.success ? parsedBody.data?.installed_agent_id : undefined;
    if (installedAgentId) {
      const ia = await prisma.installedAgent.findUnique({ where: { id: installedAgentId } });
      if (!ia || ia.userId !== request.auth!.userId) {
        return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Installed agent not found' } });
      }

      const tools = await getLatestDefinitionTools(ia.agentId);
      const scopesByProvider = requiredScopesByProvider(tools);
      scopesRequested = scopesByProvider[providerKey] ?? [];
    }

    // Fallback: minimal scope per provider (still least-privilege).
    if (scopesRequested.length === 0) {
      if (providerKey === 'gmail') scopesRequested = ['https://www.googleapis.com/auth/gmail.readonly'];
      else if (providerKey === 'notion') scopesRequested = ['read'];
      else scopesRequested = provider.scopesSupported.slice(0, 1);
    }

    // Ensure we never request scopes outside registry support.
    scopesRequested = intersect(scopesRequested, provider.scopesSupported);

    const state = await signState({
      secret: app.config.INTEGRATION_STATE_SECRET,
      state: {
        userId: request.auth!.userId,
        providerKey,
        scopesRequested,
        installedAgentId
      }
    });

    let authorizationUrl: string;

    if (providerKey === 'gmail') {
      if (!app.config.GMAIL_OAUTH_CLIENT_ID || !app.config.GMAIL_OAUTH_CLIENT_SECRET || !app.config.GMAIL_OAUTH_CALLBACK_URL) {
        throw badRequest('INTEGRATION_NOT_CONFIGURED', 'Gmail OAuth is not configured');
      }

      const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      url.searchParams.set('client_id', app.config.GMAIL_OAUTH_CLIENT_ID);
      url.searchParams.set('redirect_uri', app.config.GMAIL_OAUTH_CALLBACK_URL);
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('scope', scopesRequested.join(' '));
      url.searchParams.set('access_type', 'offline');
      url.searchParams.set('prompt', 'consent');
      url.searchParams.set('include_granted_scopes', 'true');
      url.searchParams.set('state', state);

      authorizationUrl = url.toString();
    } else if (providerKey === 'notion') {
      if (!app.config.NOTION_OAUTH_CLIENT_ID || !app.config.NOTION_OAUTH_CLIENT_SECRET || !app.config.NOTION_OAUTH_CALLBACK_URL) {
        throw badRequest('INTEGRATION_NOT_CONFIGURED', 'Notion OAuth is not configured');
      }

      const url = new URL('https://api.notion.com/v1/oauth/authorize');
      url.searchParams.set('client_id', app.config.NOTION_OAUTH_CLIENT_ID);
      url.searchParams.set('redirect_uri', app.config.NOTION_OAUTH_CALLBACK_URL);
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('owner', 'user');
      url.searchParams.set('state', state);

      authorizationUrl = url.toString();
    } else {
      throw badRequest('UNSUPPORTED_PROVIDER', 'Provider OAuth is not yet implemented');
    }

    return reply.send({
      provider_key: providerKey,
      authorization_url: authorizationUrl,
      scopes_requested: scopesRequested
    });
  });

  // OAuth callback endpoints (no auth header; state binds to user)
  app.get('/:provider/callback', async (request, reply) => {
    const providerKey = getProviderSpec((request.params as any).provider);

    const q = z
      .object({
        code: z.string().min(3),
        state: z.string().min(10)
      })
      .safeParse(request.query);

    if (!q.success) {
      throw badRequest('INVALID_QUERY', 'Invalid query');
    }

    const decoded = await verifyState({ secret: app.config.INTEGRATION_STATE_SECRET, token: q.data.state });
    if (decoded.providerKey !== providerKey) {
      throw badRequest('STATE_MISMATCH', 'State provider mismatch');
    }

    let accessToken: string;
    let refreshToken: string | undefined;
    let scopesGranted: string[] = [];

    if (providerKey === 'gmail') {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: q.data.code,
          client_id: app.config.GMAIL_OAUTH_CLIENT_ID || '',
          client_secret: app.config.GMAIL_OAUTH_CLIENT_SECRET || '',
          redirect_uri: app.config.GMAIL_OAUTH_CALLBACK_URL || '',
          grant_type: 'authorization_code'
        })
      });

      if (!tokenRes.ok) {
        const text = await tokenRes.text();
        return reply.status(401).send({ error: { code: 'OAUTH_FAILED', message: `Gmail token exchange failed: ${text}` } });
      }

      const tokenJson: any = await tokenRes.json();
      accessToken = tokenJson.access_token;
      refreshToken = tokenJson.refresh_token;
      scopesGranted = typeof tokenJson.scope === 'string' ? tokenJson.scope.split(' ').filter(Boolean) : decoded.scopesRequested;

      // Enforce least privilege: only retain scopes the user was asked for (subset).
      const provider = INTEGRATION_PROVIDERS.find((p) => p.key === providerKey)!;
      scopesGranted = intersect(intersect(scopesGranted, provider.scopesSupported), decoded.scopesRequested);
    } else if (providerKey === 'notion') {
      const basic = Buffer.from(`${app.config.NOTION_OAUTH_CLIENT_ID}:${app.config.NOTION_OAUTH_CLIENT_SECRET}`, 'utf8').toString('base64');

      const tokenRes = await fetch('https://api.notion.com/v1/oauth/token', {
        method: 'POST',
        headers: {
          authorization: `Basic ${basic}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          code: q.data.code,
          redirect_uri: app.config.NOTION_OAUTH_CALLBACK_URL
        })
      });

      if (!tokenRes.ok) {
        const text = await tokenRes.text();
        return reply.status(401).send({ error: { code: 'OAUTH_FAILED', message: `Notion token exchange failed: ${text}` } });
      }

      const tokenJson: any = await tokenRes.json();
      accessToken = tokenJson.access_token;
      refreshToken = tokenJson.refresh_token;
      scopesGranted = decoded.scopesRequested;
    } else {
      throw badRequest('UNSUPPORTED_PROVIDER', 'Provider OAuth is not yet implemented');
    }

    const accessEnc = encryptToken(accessToken, app.config.TOKEN_ENCRYPTION_KEY);
    const refreshEnc = refreshToken ? encryptToken(refreshToken, app.config.TOKEN_ENCRYPTION_KEY) : null;

    await prisma.userIntegration.upsert({
      where: { userId_providerKey: { userId: decoded.userId, providerKey } },
      update: {
        accessTokenEnc: accessEnc,
        refreshTokenEnc: refreshEnc,
        scopesGranted,
        connectedAt: new Date(),
        revokedAt: null
      },
      create: {
        userId: decoded.userId,
        providerKey,
        accessTokenEnc: accessEnc,
        refreshTokenEnc: refreshEnc,
        scopesGranted,
        connectedAt: new Date()
      }
    });

    // TASK 4.4 — Create AgentIntegrationGrant rows when possible
    // If connect was initiated for a specific installed agent, try to grant immediately.
    if (decoded.installedAgentId) {
      const ia = await prisma.installedAgent.findUnique({ where: { id: decoded.installedAgentId } });
      if (ia && ia.userId === decoded.userId) {
        await ensureGrantsForInstalledAgent({
          userId: decoded.userId,
          installedAgentId: ia.id,
          agentId: ia.agentId
        });
      }
    } else {
      // Otherwise, grant for any installed agents that already declare these tools.
      const installed = await prisma.installedAgent.findMany({ where: { userId: decoded.userId } });
      for (const ia of installed) {
        await ensureGrantsForInstalledAgent({ userId: decoded.userId, installedAgentId: ia.id, agentId: ia.agentId });
      }
    }

    return reply.send({
      ok: true,
      provider_key: providerKey,
      scopes_granted: scopesGranted
    });
  });
};
