import type { Context } from 'hono';

import {
  createBook as createBookService,
  deleteBook as deleteBookService,
  getBookById as getBookByIdService,
  listBooks as listBooksService,
  searchBooks as searchBooksService,
  updateBook as updateBookService,
} from '../services/books.js';
import type { AppBindings } from '../types.js';
import { bookInputSchema, bookSearchSchema, idParamSchema } from '../validators.js';

export const listBooks = (c: Context<AppBindings>) => c.json(listBooksService());

export const searchBooks = (c: Context<AppBindings>) => {
  const { q } = bookSearchSchema.parse(c.req.query());
  return c.json(searchBooksService(q));
};

export const getBookById = (c: Context<AppBindings>) => {
  const { id } = idParamSchema.parse(c.req.param());
  return c.json(getBookByIdService(id));
};

export const createBook = async (c: Context<AppBindings>) => {
  const payload = bookInputSchema.parse(await c.req.json());
  return c.json(createBookService(payload), 201);
};

export const updateBook = async (c: Context<AppBindings>) => {
  const { id } = idParamSchema.parse(c.req.param());
  const payload = bookInputSchema.parse(await c.req.json());
  return c.json(updateBookService(id, payload));
};

export const deleteBook = (c: Context<AppBindings>) => {
  const { id } = idParamSchema.parse(c.req.param());
  deleteBookService(id);
  return c.body(null, 204);
};
