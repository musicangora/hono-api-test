import { ApiError } from '../errors.js';
import {
  createBookRecord,
  deleteBookById,
  findAllBooks,
  findBookById,
  findBookByIsbn,
  searchBooksByQuery,
  updateBookRecord,
} from '../repositories/books.js';

type SaveBookInput = {
  title: string;
  author: string;
  isbn: string;
  publishedYear?: number | null;
  description?: string | null;
};

const normalizeBookInput = (payload: SaveBookInput) => ({
  ...payload,
  publishedYear: payload.publishedYear ?? null,
  description: payload.description ?? null,
});

export const listBooks = () => findAllBooks();

export const searchBooks = (query: string) => searchBooksByQuery(query);

export const getBookById = (id: number) => {
  const book = findBookById(id);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }

  return book;
};

export const createBook = (payload: SaveBookInput) => {
  const duplicate = findBookByIsbn(payload.isbn);
  if (duplicate) {
    throw new ApiError(409, 'ISBN already exists');
  }

  return createBookRecord(normalizeBookInput(payload));
};

export const updateBook = (id: number, payload: SaveBookInput) => {
  const existing = findBookById(id);
  if (!existing) {
    throw new ApiError(404, 'Book not found');
  }

  if (payload.isbn !== existing.isbn) {
    const isbnConflict = findBookByIsbn(payload.isbn);
    if (isbnConflict) {
      throw new ApiError(409, 'ISBN already exists');
    }
  }

  return updateBookRecord(id, {
    ...normalizeBookInput(payload),
    updatedAt: new Date(),
  });
};

export const deleteBook = (id: number) => {
  const existing = findBookById(id);
  if (!existing) {
    throw new ApiError(404, 'Book not found');
  }

  try {
    deleteBookById(id);
  } catch {
    throw new ApiError(409, 'Book cannot be deleted while rental history exists');
  }
};
