import { SignJWT, jwtVerify } from 'jose';

export interface AccessTokenClaims {
  sub: string; // userId
  sid: string; // session id
}

export async function signAccessToken(params: {
  userId: string;
  sessionId: string;
  secret: string;
  ttlSeconds: number;
}): Promise<string> {
  const secretKey = new TextEncoder().encode(params.secret);

  return await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(params.userId)
    .setIssuedAt()
    .setExpirationTime(`${params.ttlSeconds}s`)
    .setJti(params.sessionId)
    .sign(secretKey);
}

export async function verifyAccessToken(params: {
  token: string;
  secret: string;
}): Promise<AccessTokenClaims> {
  const secretKey = new TextEncoder().encode(params.secret);
  const res = await jwtVerify(params.token, secretKey, { algorithms: ['HS256'] });

  const userId = res.payload.sub;
  const sessionId = res.payload.jti;

  if (!userId || !sessionId) {
    throw new Error('Invalid token');
  }

  return { sub: userId, sid: sessionId };
}
