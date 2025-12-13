import { FastifyPluginAsync } from 'fastify';
import oauthPlugin, { OAuth2Namespace } from '@fastify/oauth2';
import { upsertUser, createSessionAndTokens } from './common.js';

const oauth2: any = oauthPlugin;

export const authGoogleRoutes: FastifyPluginAsync = async (app) => {
  if (!app.config.GOOGLE_CLIENT_ID || !app.config.GOOGLE_CLIENT_SECRET || !app.config.GOOGLE_CALLBACK_URL) {
    app.log.warn('Google OAuth env vars not set; /v1/auth/google routes will be unavailable');
    return;
  }

  await app.register(oauthPlugin, {
    name: 'googleOAuth2',
    scope: ['profile', 'email'],
    credentials: {
      client: {
        id: app.config.GOOGLE_CLIENT_ID,
        secret: app.config.GOOGLE_CLIENT_SECRET
      },
      auth: oauth2.GOOGLE_CONFIGURATION
    },
    startRedirectPath: '/login',
    callbackUri: app.config.GOOGLE_CALLBACK_URL,
    callbackUriParams: {
      access_type: 'offline'
    },
    pkce: 'S256'
  });

  app.get('/callback', async (request, reply) => {
    // PKCE: use (request, reply)
    const token = await app.googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(request, reply);

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        authorization: `Bearer ${token.token.access_token}`
      }
    });

    if (!userInfoRes.ok) {
      app.log.error({ status: userInfoRes.status }, 'google userinfo failed');
      return reply.status(401).send({ error: { code: 'OAUTH_FAILED', message: 'Google userinfo failed' } });
    }

    const profile: any = await userInfoRes.json();
    const email = profile.email as string | undefined;

    if (!email) {
      return reply.status(400).send({ error: { code: 'NO_EMAIL', message: 'Google account has no email' } });
    }

    const user = await upsertUser({
      email,
      name: profile.name ?? null,
      provider: 'google',
      providerUserId: profile.sub ?? null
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
      // Dev convenience only (tokens in URL are not recommended for production).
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
    googleOAuth2: OAuth2Namespace;
  }
}
