import { desc, eq, like, or } from 'drizzle-orm';

import { db } from '../../db/index.js';
import { books } from '../../db/schema.js';

export const createBooksRepository = () => ({
  findAll: () => db.select().from(books).orderBy(desc(books.createdAt)).all(),

  search: (query: string) => {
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
  },

  findById: (id: number) => db.select().from(books).where(eq(books.id, id)).get(),

  findByIsbn: (isbn: string) =>
    db.select({ id: books.id, isbn: books.isbn }).from(books).where(eq(books.isbn, isbn)).get(),

  create: (payload: typeof books.$inferInsert) =>
    db.insert(books).values(payload).returning().get(),

  update: (id: number, payload: Partial<typeof books.$inferInsert>) =>
    db.update(books).set(payload).where(eq(books.id, id)).returning().get(),

  deleteById: (id: number) => db.delete(books).where(eq(books.id, id)).run(),
});

export type BooksRepository = ReturnType<typeof createBooksRepository>;
