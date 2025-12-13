import { describe, expect, it } from 'vitest';
import { hashRefreshToken, sha256 } from './crypto.js';

describe('crypto helpers', () => {
  it('sha256 is stable', () => {
    expect(sha256('abc')).toBe(sha256('abc'));
    expect(sha256('abc')).not.toBe(sha256('abcd'));
  });

  it('hashRefreshToken depends on pepper', () => {
    const t = 'refresh-token';
    expect(hashRefreshToken(t, 'pepper1')).not.toBe(hashRefreshToken(t, 'pepper2'));
  });
});
