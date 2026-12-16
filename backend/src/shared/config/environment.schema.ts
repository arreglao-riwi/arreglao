import { z } from 'zod';

export const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(32).optional(),
  FRONTEND_ORIGIN: z.string().url().optional(),
  AUTH_COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']).default('lax'),
  UPLOADS_DIR: z.string().min(1).default('uploads'),
  API_PUBLIC_URL: z.string().url().optional(),
}).superRefine((config, context) => {
  if (config.NODE_ENV !== 'test' && !config.JWT_SECRET) {
    context.addIssue({
      code: 'custom',
      path: ['JWT_SECRET'],
      message: 'JWT_SECRET is required outside the test environment',
    });
  }
  if (config.NODE_ENV !== 'test' && !config.DATABASE_URL) {
    context.addIssue({
      code: 'custom',
      path: ['DATABASE_URL'],
      message: 'DATABASE_URL is required outside the test environment',
    });
  }
  if (config.NODE_ENV !== 'test' && !config.FRONTEND_ORIGIN) {
    context.addIssue({
      code: 'custom',
      path: ['FRONTEND_ORIGIN'],
      message: 'FRONTEND_ORIGIN is required outside the test environment',
    });
  }
});

export type Environment = z.infer<typeof environmentSchema>;
