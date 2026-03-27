import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

import { onError } from './middleware/error-handler';
import { authPlaceholderMiddleware } from './middleware/auth';
import { apiRouter } from './routes';
import { requestContextMiddleware } from './middleware/request-context';
import type { AppBindings } from './types';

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
