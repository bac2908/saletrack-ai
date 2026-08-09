import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const optionalSecretSchema = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().min(1).optional(),
);

const envSchema = z.object({
  CORS_ORIGIN: z.string().trim().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .trim()
    .refine((value) => value.startsWith('postgresql://') || value.startsWith('postgres://'), {
      message: 'DATABASE_URL must be a PostgreSQL connection string',
    }),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  OPENAI_API_KEY: optionalSecretSchema,
  OPENAI_MODEL: z.string().trim().min(1).max(100).default('gpt-5.6-terra'),
  OPENAI_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(60_000).default(15_000),
  PORT: z.coerce.number().int().min(1).max(65_535).default(5000),
  SESSION_TTL_HOURS: z.coerce
    .number()
    .int()
    .min(1)
    .max(24 * 30)
    .default(24 * 7),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsedEnv.error)}`);
}

export const env = {
  ...parsedEnv.data,
  CORS_ORIGINS: parsedEnv.data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
