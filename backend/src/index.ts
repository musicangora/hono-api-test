import { serve } from '@hono/node-server';
import { fileURLToPath } from 'node:url';

import { createApp } from './app.js';
import { env } from './config.js';

const app = createApp();

const entryFilePath = process.argv[1];
const currentFilePath = fileURLToPath(import.meta.url);

if (entryFilePath === currentFilePath) {
  serve({
    fetch: app.fetch,
    port: env.PORT,
  });
}

export default app;
