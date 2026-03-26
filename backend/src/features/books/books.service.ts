import { ApiError } from '../../errors.js';
import type { BooksRepository } from './books.repository.js';

type Dependencies = {
  booksRepository: BooksRepository;
};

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

export const createBooksService = ({ booksRepository }: Dependencies) => ({
  listBooks: () => booksRepository.findAll(),

  searchBooks: (query: string) => booksRepository.search(query),

  getBookById: (id: number) => {
    const book = booksRepository.findById(id);
    if (!book) {
      throw new ApiError(404, 'Book not found');
    }

    return book;
  },

  createBook: (payload: SaveBookInput) => {
    const duplicate = booksRepository.findByIsbn(payload.isbn);
    if (duplicate) {
      throw new ApiError(409, 'ISBN already exists');
    }

    return booksRepository.create(normalizeBookInput(payload));
  },

  updateBook: (id: number, payload: SaveBookInput) => {
    const existing = booksRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Book not found');
    }

    if (payload.isbn !== existing.isbn) {
      const isbnConflict = booksRepository.findByIsbn(payload.isbn);
      if (isbnConflict) {
        throw new ApiError(409, 'ISBN already exists');
      }
    }

    return booksRepository.update(id, {
      ...normalizeBookInput(payload),
      updatedAt: new Date(),
    });
  },

  deleteBook: (id: number) => {
    const existing = booksRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Book not found');
    }

    try {
      booksRepository.deleteById(id);
    } catch {
      throw new ApiError(409, 'Book cannot be deleted while rental history exists');
    }
  },
});

export type BooksService = ReturnType<typeof createBooksService>;
