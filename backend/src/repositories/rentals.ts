import { and, desc, eq, isNull } from 'drizzle-orm';

import { db } from '../db/index.js';
import { books, rentals, users } from '../db/schema.js';

export const findAllRentalsDetailed = () =>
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
    .all();

export const findRentalsByUserId = (userId: number) =>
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
    .all();

export const findRentalById = (rentalId: number) =>
  db.select().from(rentals).where(eq(rentals.id, rentalId)).get();

export const findActiveRentalByBookId = (bookId: number) =>
  db
    .select({ id: rentals.id })
    .from(rentals)
    .where(and(eq(rentals.bookId, bookId), isNull(rentals.returnedAt)))
    .get();

export const createRentalRecord = (userId: number, bookId: number) =>
  db.insert(rentals).values({ userId, bookId }).returning().get();

export const markRentalAsReturned = (rentalId: number) =>
  db
    .update(rentals)
    .set({ returnedAt: new Date() })
    .where(eq(rentals.id, rentalId))
    .returning()
    .get();
