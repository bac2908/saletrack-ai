import type { UserRole } from '../generated/prisma/client.js';

export interface AuthContext {
  role: UserRole;
  saleId: number | null;
  userId: number;
}

export function isSalesUser(auth: AuthContext) {
  return auth.role === 'SALES';
}
