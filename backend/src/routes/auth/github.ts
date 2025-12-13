import { FastifyPluginAsync } from 'fastify';
import oauthPlugin, { OAuth2Namespace } from '@fastify/oauth2';
import { upsertUser, createSessionAndTokens } from './common.js';

const oauth2: any = oauthPlugin;

export const authGithubRoutes: FastifyPluginAsync = async (app) => {
  if (!app.config.GITHUB_CLIENT_ID || !app.config.GITHUB_CLIENT_SECRET || !app.config.GITHUB_CALLBACK_URL) {
    app.log.warn('GitHub OAuth env vars not set; /v1/auth/github routes will be unavailable');
    return;
  }

  await app.register(oauthPlugin, {
    name: 'githubOAuth2',
    scope: ['read:user', 'user:email'],
    credentials: {
      client: {
        id: app.config.GITHUB_CLIENT_ID,
        secret: app.config.GITHUB_CLIENT_SECRET
      },
      auth: oauth2.GITHUB_CONFIGURATION
    },
    startRedirectPath: '/login',
    callbackUri: app.config.GITHUB_CALLBACK_URL,
    pkce: 'S256'
  });

  app.get('/callback', async (request, reply) => {
    const token = await app.githubOAuth2.getAccessTokenFromAuthorizationCodeFlow(request, reply);

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        authorization: `Bearer ${token.token.access_token}`,
        'user-agent': 'aera-os'
      }
    });

    if (!userRes.ok) {
      return reply.status(401).send({ error: { code: 'OAUTH_FAILED', message: 'GitHub user fetch failed' } });
    }

    const ghUser: any = await userRes.json();

    // GitHub email may be null; fetch emails endpoint.
    const emailsRes = await fetch('https://api.github.com/user/emails', {
      headers: {
        authorization: `Bearer ${token.token.access_token}`,
        'user-agent': 'aera-os'
      }
    });

    if (!emailsRes.ok) {
      return reply.status(401).send({ error: { code: 'OAUTH_FAILED', message: 'GitHub emails fetch failed' } });
    }

    const emails: any[] = await emailsRes.json();
    const primary = emails.find((e) => e.primary) ?? emails[0];
    const email = primary?.email as string | undefined;

    if (!email) {
      return reply.status(400).send({ error: { code: 'NO_EMAIL', message: 'GitHub account has no email' } });
    }

    const user = await upsertUser({
      email,
      name: ghUser.name ?? ghUser.login ?? null,
      provider: 'github',
      providerUserId: String(ghUser.id ?? '') || null
    });

    const session = await createSessionAndTokens({ request, userId: user.id });

    const payload = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      access_token: session.accessToken,
      refresh_token: session.refreshToken,
      role_required: user.role == null
    };

    if (app.config.POST_AUTH_REDIRECT_URL) {
      const url = new URL(app.config.POST_AUTH_REDIRECT_URL);
      url.searchParams.set('access_token', session.accessToken);
      url.searchParams.set('refresh_token', session.refreshToken);
      return reply.redirect(url.toString());
    }

    return reply.send(payload);
  });
};

declare module 'fastify' {
  interface FastifyInstance {
    githubOAuth2: OAuth2Namespace;
  }
}
