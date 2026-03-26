import { Hono } from 'hono';

import type { AppBindings } from '../../types.js';
import { bookInputSchema, bookSearchSchema, idParamSchema } from '../../validators.js';
import type { BooksService } from './books.service.js';

type Dependencies = {
  booksService: BooksService;
};

export const createBooksRouter = ({ booksService }: Dependencies) => {
  const router = new Hono<AppBindings>();

  router.get('/', (c) => c.json(booksService.listBooks()));

  router.get('/search', (c) => {
    const { q } = bookSearchSchema.parse(c.req.query());
    return c.json(booksService.searchBooks(q));
  });

  router.get('/:id', (c) => {
    const { id } = idParamSchema.parse(c.req.param());
    return c.json(booksService.getBookById(id));
  });

  router.post('/', async (c) => {
    const payload = bookInputSchema.parse(await c.req.json());
    return c.json(booksService.createBook(payload), 201);
  });

  router.put('/:id', async (c) => {
    const { id } = idParamSchema.parse(c.req.param());
    const payload = bookInputSchema.parse(await c.req.json());
    return c.json(booksService.updateBook(id, payload));
  });

  router.delete('/:id', (c) => {
    const { id } = idParamSchema.parse(c.req.param());
    booksService.deleteBook(id);
    return c.body(null, 204);
  });

  return router;
};
