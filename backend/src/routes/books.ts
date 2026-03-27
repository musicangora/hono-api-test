import { Hono } from 'hono';

import {
  createBook,
  deleteBook,
  getBookById,
  listBooks,
  searchBooks,
  updateBook,
} from '../controllers/books.js';
import type { AppBindings } from '../types.js';

export const booksRouter = new Hono<AppBindings>();

booksRouter.get('/', listBooks);
booksRouter.get('/search', searchBooks);
booksRouter.get('/:id', getBookById);
booksRouter.post('/', createBook);
booksRouter.put('/:id', updateBook);
booksRouter.delete('/:id', deleteBook);
