import { describe, expect, it } from 'vitest';
import { signAccessToken, verifyAccessToken } from './tokens.js';

describe('access tokens', () => {
  it('signs and verifies a token', async () => {
    const token = await signAccessToken({
      userId: 'user-123',
      sessionId: 'sess-abc',
      secret: 'super-secret-super-secret',
      ttlSeconds: 60
    });

    const claims = await verifyAccessToken({ token, secret: 'super-secret-super-secret' });

    expect(claims.sub).toBe('user-123');
    expect(claims.sid).toBe('sess-abc');
  });
});
