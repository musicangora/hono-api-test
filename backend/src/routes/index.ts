import { Hono } from 'hono';

import { booksRouter } from './books';
import { rentalsRouter } from './rentals';
import type { AppBindings } from '../types';

export const apiRouter = new Hono<AppBindings>();

apiRouter.route('/books', booksRouter);
apiRouter.route('/rentals', rentalsRouter);
