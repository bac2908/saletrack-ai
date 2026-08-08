import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, logout, me } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { loginSchema } from '../validators/auth.validator.js';

const router = Router();

const loginLimiter = rateLimit({
  identifier: 'login',
  legacyHeaders: false,
  limit: 10,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  windowMs: 15 * 60 * 1000,
});

router.post('/login', loginLimiter, validateRequest(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

export default router;
