import { Hono } from 'hono';

import { booksController } from '../controllers/books.js';
import type { AppBindings } from '../types.js';

export const booksRouter = new Hono<AppBindings>();

booksRouter.get('/', booksController.list);
booksRouter.get('/search', booksController.search);
booksRouter.get('/:id', booksController.getById);
booksRouter.post('/', booksController.create);
booksRouter.put('/:id', booksController.update);
booksRouter.delete('/:id', booksController.remove);
