import { desc, eq, like, or } from 'drizzle-orm';

import { db } from '../db/index.js';
import { books } from '../db/schema.js';

export const findAllBooks = () =>
  db.select().from(books).orderBy(desc(books.createdAt)).all();

export const searchBooksByQuery = (query: string) => {
  const term = `%${query}%`;

  return db
    .select()
    .from(books)
    .where(
      or(
        like(books.title, term),
        like(books.author, term),
        like(books.isbn, term),
      ),
    )
    .orderBy(desc(books.createdAt))
    .all();
};

export const findBookById = (id: number) =>
  db.select().from(books).where(eq(books.id, id)).get();

export const findBookByIsbn = (isbn: string) =>
  db.select({ id: books.id, isbn: books.isbn }).from(books).where(eq(books.isbn, isbn)).get();

export const createBookRecord = (payload: typeof books.$inferInsert) =>
  db.insert(books).values(payload).returning().get();

export const updateBookRecord = (id: number, payload: Partial<typeof books.$inferInsert>) =>
  db.update(books).set(payload).where(eq(books.id, id)).returning().get();

export const deleteBookById = (id: number) =>
  db.delete(books).where(eq(books.id, id)).run();
