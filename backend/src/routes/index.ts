import { Hono } from 'hono';

import { booksRouter } from './books.js';
import { rentalsRouter } from './rentals.js';
import type { AppBindings } from '../types.js';

export const apiRouter = new Hono<AppBindings>();

apiRouter.route('/books', booksRouter);
apiRouter.route('/rentals', rentalsRouter);
