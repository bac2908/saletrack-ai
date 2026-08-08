import { createHash, randomBytes } from 'node:crypto';
import type { Response } from 'express';
import { env } from '../config/env.js';

export const SESSION_COOKIE_NAME = env.NODE_ENV === 'production' ? '__Host-saletrack_session' : 'saletrack_session';

const cookieOptions = {
  httpOnly: true,
  path: '/',
  sameSite: 'strict' as const,
  secure: env.NODE_ENV === 'production',
};

export function createSessionToken() {
  return randomBytes(32).toString('base64url');
}

export function hashSessionToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function readCookie(cookieHeader: string | undefined, name: string) {
  if (!cookieHeader) {
    return undefined;
  }

  for (const part of cookieHeader.split(';')) {
    const separatorIndex = part.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = part.slice(0, separatorIndex).trim();
    if (key === name) {
      const value = part.slice(separatorIndex + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return undefined;
      }
    }
  }

  return undefined;
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: env.SESSION_TTL_HOURS * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, cookieOptions);
}
