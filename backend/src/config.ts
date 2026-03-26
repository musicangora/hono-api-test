import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default('./data/library.db'),
  PORT: z.coerce.number().int().positive().default(3000),
  DEFAULT_USER_ID: z.coerce.number().int().positive().default(3),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  PORT: process.env.PORT,
  DEFAULT_USER_ID: process.env.DEFAULT_USER_ID,
});
