import type { AuthUser, LoginInput } from '@saletrack/contracts';
import { api } from './api';

export const authService = {
  login: (input: LoginInput) => api.post<AuthUser>('/auth/login', input),
  logout: () => api.post<null>('/auth/logout', {}),
  me: () => api.get<AuthUser>('/auth/me'),
};
