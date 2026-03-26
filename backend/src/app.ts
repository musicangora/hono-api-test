import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

import { createApiRouter } from './lib/api-router.js';
import { createAppDependencies, type AppDependencies } from './lib/dependencies.js';
import { onError } from './middleware/error-handler.js';
import { authPlaceholderMiddleware } from './middleware/auth.js';
import { requestContextMiddleware } from './middleware/request-context.js';
import type { AppBindings } from './types.js';

export const createApp = (options?: {
  enableLogger?: boolean;
  dependencies?: AppDependencies;
}) => {
  const app = new Hono<AppBindings>();
  const dependencies = options?.dependencies ?? createAppDependencies();

  if (options?.enableLogger ?? true) {
    app.use('*', logger());
  }

  app.use('*', cors());
  app.use('*', requestContextMiddleware);
  app.use('/api/*', authPlaceholderMiddleware);

  app.onError(onError);

  app.get('/healthz', (c) => c.json({ status: 'ok' }));
  app.route('/api', createApiRouter(dependencies));

  return app;
};
