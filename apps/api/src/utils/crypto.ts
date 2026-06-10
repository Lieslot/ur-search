import { createHash, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

const ITERATIONS = 120_000;
const KEY_LENGTH = 32;
const DIGEST = 'sha256';

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const key = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString('hex');
  return `${ITERATIONS}:${salt}:${key}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  const [iterationsRaw, salt, expected] = hash.split(':');
  if (!iterationsRaw || !salt || !expected) return false;
  const key = pbkdf2Sync(password, salt, Number(iterationsRaw), KEY_LENGTH, DIGEST);
  const expectedBuffer = Buffer.from(expected, 'hex');
  return expectedBuffer.length === key.length && timingSafeEqual(expectedBuffer, key);
}

export function createSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string, secret: string): string {
  return createHash('sha256').update(`${secret}:${token}`).digest('hex');
}
