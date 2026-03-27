import type { Context } from 'hono';

import type { AppBindings } from '../types.js';
import { bookInputSchema, bookSearchSchema, idParamSchema } from '../validators.js';
import type { BooksService } from '../services/books.js';

type Dependencies = {
  booksService: BooksService;
};

export const createBooksController = ({ booksService }: Dependencies) => ({
  list: (c: Context<AppBindings>) => c.json(booksService.listBooks()),

  search: (c: Context<AppBindings>) => {
    const { q } = bookSearchSchema.parse(c.req.query());
    return c.json(booksService.searchBooks(q));
  },

  getById: (c: Context<AppBindings>) => {
    const { id } = idParamSchema.parse(c.req.param());
    return c.json(booksService.getBookById(id));
  },

  create: async (c: Context<AppBindings>) => {
    const payload = bookInputSchema.parse(await c.req.json());
    return c.json(booksService.createBook(payload), 201);
  },

  update: async (c: Context<AppBindings>) => {
    const { id } = idParamSchema.parse(c.req.param());
    const payload = bookInputSchema.parse(await c.req.json());
    return c.json(booksService.updateBook(id, payload));
  },

  remove: (c: Context<AppBindings>) => {
    const { id } = idParamSchema.parse(c.req.param());
    booksService.deleteBook(id);
    return c.body(null, 204);
  },
});

export type BooksController = ReturnType<typeof createBooksController>;
