import type { AuthUser, LoginInput } from '@saletrack/contracts';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let active = true;

    authService
      .me()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    const handleUnauthorized = () => setUser(null);
    window.addEventListener('saletrack:unauthorized', handleUnauthorized);

    return () => {
      active = false;
      window.removeEventListener('saletrack:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const authenticatedUser = await authService.login(input);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      can: (...roles: AuthUser['role'][]) => Boolean(user && roles.includes(user.role)),
      loading,
      login,
      logout,
      user,
    }),
    [loading, login, logout, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
