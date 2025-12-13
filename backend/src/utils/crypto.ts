import crypto from 'node:crypto';

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function hashRefreshToken(refreshToken: string, pepper: string): string {
  // Pepper is a server secret so leaked DB hashes are less useful.
  return sha256(`${pepper}:${refreshToken}`);
}

export function hashMagicToken(magicToken: string, pepper: string): string {
  return sha256(`${pepper}:magic:${magicToken}`);
}
