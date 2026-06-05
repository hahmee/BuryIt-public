import { randomBytes } from 'node:crypto';

export function generateOAuthState(): string {
  return randomBytes(18).toString('base64url');
}
