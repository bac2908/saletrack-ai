import type { AuthUser, LoginInput, UserRole } from '@saletrack/contracts';
import { createContext } from 'react';

export interface AuthContextValue {
  can: (...roles: UserRole[]) => boolean;
  loading: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  user: AuthUser | null;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
