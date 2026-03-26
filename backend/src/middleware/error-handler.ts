import type { Context } from 'hono';
import { ZodError } from 'zod';

import { ApiError } from '../errors.js';

export const onError = (error: Error, c: Context) => {
  if (error instanceof ZodError) {
    return c.json(
      {
        message: 'Validation failed',
        issues: error.issues,
      },
      400,
    );
  }

  if (error instanceof ApiError) {
    return c.json({ message: error.message }, error.status as 400 | 401 | 403 | 404 | 409 | 500);
  }

  console.error(error);
  return c.json({ message: 'Internal server error' }, 500);
};
