import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../generated/prisma/client.js';
import { authService } from '../services/auth.service.js';
import { forbidden, unauthorized } from '../utils/errors.js';
import { readCookie, SESSION_COOKIE_NAME } from '../utils/session.js';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = readCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    if (!token) {
      throw unauthorized();
    }

    const { tokenHash, user } = await authService.authenticate(token);
    req.auth = { role: user.role, saleId: user.saleId, userId: user.id };
    req.sessionTokenHash = tokenHash;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth || !allowedRoles.includes(req.auth.role)) {
      return next(forbidden());
    }
    next();
  };
}
