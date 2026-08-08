import { authService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  clearSessionCookie,
  hashSessionToken,
  readCookie,
  SESSION_COOKIE_NAME,
  setSessionCookie,
} from '../utils/session.js';
import { sendSuccess } from '../utils/response.js';

export const login = asyncHandler(async (req, res) => {
  const { token, user } = await authService.login(req.body);
  setSessionCookie(res, token);
  res.setHeader('Cache-Control', 'no-store');
  sendSuccess(res, user, 'Login successful');
});

export const me = asyncHandler(async (req, res) => {
  const token = readCookie(req.headers.cookie, SESSION_COOKIE_NAME)!;
  const { user } = await authService.authenticate(token);
  res.setHeader('Cache-Control', 'no-store');
  sendSuccess(res, user, 'Current user retrieved successfully');
});

export const logout = asyncHandler(async (req, res) => {
  const token = readCookie(req.headers.cookie, SESSION_COOKIE_NAME);
  if (token) {
    await authService.logout(hashSessionToken(token));
  }
  clearSessionCookie(res);
  res.setHeader('Cache-Control', 'no-store');
  sendSuccess(res, null, 'Logout successful');
});
