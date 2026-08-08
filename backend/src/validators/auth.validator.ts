import { loginInputSchema } from '@saletrack/contracts';
import { z } from 'zod';

export const loginSchema = z.object({
  body: loginInputSchema,
});
