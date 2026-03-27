import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

import { onError } from './middleware/error-handler.js';
import { authPlaceholderMiddleware } from './middleware/auth.js';
import { apiRouter } from './routes/index.js';
import { requestContextMiddleware } from './middleware/request-context.js';
import type { AppBindings } from './types.js';

export const createApp = (options?: { enableLogger?: boolean }) => {
  const app = new Hono<AppBindings>();

  if (options?.enableLogger ?? true) {
    app.use('*', logger());
  }

  app.use('*', cors());
  app.use('*', requestContextMiddleware);
  app.use('/api/*', authPlaceholderMiddleware);

  app.onError(onError);

  app.get('/healthz', (c) => c.json({ status: 'ok' }));
  app.route('/api', apiRouter);

  return app;
};
