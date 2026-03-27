import { Hono } from 'hono';

import type { AppBindings } from '../types.js';
import type { AppDependencies } from '../lib/dependencies.js';

export const createApiRouter = (dependencies: AppDependencies) => {
  const router = new Hono<AppBindings>();

  router.route('/books', dependencies.routers.booksRouter);
  router.route('/rentals', dependencies.routers.rentalsRouter);

  return router;
};
