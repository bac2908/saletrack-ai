import 'express';
import type { UserRole } from '../generated/prisma/client.js';

declare global {
  namespace Express {
    interface Request {
      auth?: {
        role: UserRole;
        saleId: number | null;
        userId: number;
      };
      sessionTokenHash?: string;
    }
  }
}

export {};
