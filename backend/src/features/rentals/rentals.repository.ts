import { and, desc, eq, isNull } from 'drizzle-orm';

import { db } from '../../db/index.js';
import { books, rentals, users } from '../../db/schema.js';

export const createRentalsRepository = () => ({
  findAllDetailed: () =>
    db
      .select({
        id: rentals.id,
        rentedAt: rentals.rentedAt,
        returnedAt: rentals.returnedAt,
        user: {
          id: users.id,
          username: users.username,
          role: users.role,
        },
        book: {
          id: books.id,
          title: books.title,
          author: books.author,
          isbn: books.isbn,
        },
      })
      .from(rentals)
      .innerJoin(users, eq(rentals.userId, users.id))
      .innerJoin(books, eq(rentals.bookId, books.id))
      .orderBy(desc(rentals.rentedAt))
      .all(),

  findAllByUserId: (userId: number) =>
    db
      .select({
        id: rentals.id,
        rentedAt: rentals.rentedAt,
        returnedAt: rentals.returnedAt,
        book: {
          id: books.id,
          title: books.title,
          author: books.author,
          isbn: books.isbn,
        },
      })
      .from(rentals)
      .innerJoin(books, eq(rentals.bookId, books.id))
      .where(eq(rentals.userId, userId))
      .orderBy(desc(rentals.rentedAt))
      .all(),

  findById: (rentalId: number) =>
    db.select().from(rentals).where(eq(rentals.id, rentalId)).get(),

  findActiveByBookId: (bookId: number) =>
    db
      .select({ id: rentals.id })
      .from(rentals)
      .where(and(eq(rentals.bookId, bookId), isNull(rentals.returnedAt)))
      .get(),

  create: (userId: number, bookId: number) =>
    db.insert(rentals).values({ userId, bookId }).returning().get(),

  markReturned: (rentalId: number) =>
    db
      .update(rentals)
      .set({ returnedAt: new Date() })
      .where(eq(rentals.id, rentalId))
      .returning()
      .get(),
});

export type RentalsRepository = ReturnType<typeof createRentalsRepository>;
