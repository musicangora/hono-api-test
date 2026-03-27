import { Hono } from 'hono';

import type { BooksController } from '../controllers/books.js';
import type { AppBindings } from '../types.js';

type Dependencies = {
  booksController: BooksController;
};

export const createBooksRouter = ({ booksController }: Dependencies) => {
  const router = new Hono<AppBindings>();

  router.get('/', booksController.list);
  router.get('/search', booksController.search);
  router.get('/:id', booksController.getById);
  router.post('/', booksController.create);
  router.put('/:id', booksController.update);
  router.delete('/:id', booksController.remove);

  return router;
};
