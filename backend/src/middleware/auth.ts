import { createMiddleware } from 'hono/factory';

import type { AppBindings } from '../types.js';

export const authPlaceholderMiddleware = createMiddleware<AppBindings>(async (_, next) => {
  await next();
});
