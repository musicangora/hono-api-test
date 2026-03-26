import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const bookInputSchema = z.object({
  title: z.string().trim().min(1).max(255),
  author: z.string().trim().min(1).max(255),
  isbn: z.string().trim().min(10).max(32),
  publishedYear: z.number().int().min(0).max(3000).nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
});

export const bookSearchSchema = z.object({
  q: z.string().trim().min(1),
});

export const rentalCreateSchema = z.object({
  bookId: z.coerce.number().int().positive(),
  userId: z.coerce.number().int().positive().optional(),
});
