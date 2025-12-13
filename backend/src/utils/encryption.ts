import crypto from 'node:crypto';

function deriveKey(secret: string): Buffer {
  // In production, prefer using a random 32-byte key. For convenience we derive 32 bytes.
  return crypto.createHash('sha256').update(secret).digest();
}

export interface EncryptedToken {
  v: 1;
  alg: 'aes-256-gcm';
  iv: string; // base64url
  tag: string; // base64url
  data: string; // base64url
}

export function encryptToken(plaintext: string, secret: string): string {
  const key = deriveKey(secret);
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  const payload: EncryptedToken = {
    v: 1,
    alg: 'aes-256-gcm',
    iv: iv.toString('base64url'),
    tag: tag.toString('base64url'),
    data: ciphertext.toString('base64url')
  };

  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decryptToken(ciphertextB64Url: string, secret: string): string {
  const raw = Buffer.from(ciphertextB64Url, 'base64url').toString('utf8');
  const parsed = JSON.parse(raw) as EncryptedToken;

  if (parsed.v !== 1 || parsed.alg !== 'aes-256-gcm') {
    throw new Error('Unsupported encrypted token format');
  }

  const key = deriveKey(secret);
  const iv = Buffer.from(parsed.iv, 'base64url');
  const tag = Buffer.from(parsed.tag, 'base64url');
  const data = Buffer.from(parsed.data, 'base64url');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);

  const plaintext = Buffer.concat([decipher.update(data), decipher.final()]);
  return plaintext.toString('utf8');
}
