import { relations } from 'drizzle-orm';
import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';

export const users = sqliteTable(
  'users',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    username: text('username').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: text('role', { enum: ['ADMIN', 'STAFF', 'USER'] }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .$defaultFn(() => new Date())
      .notNull(),
  },
  (table) => ({
    usernameIdx: uniqueIndex('users_username_idx').on(table.username),
  }),
);

export const books = sqliteTable(
  'books',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    author: text('author').notNull(),
    isbn: text('isbn').notNull(),
    publishedYear: integer('published_year'),
    description: text('description'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .$defaultFn(() => new Date())
      .notNull(),
  },
  (table) => ({
    isbnIdx: uniqueIndex('books_isbn_idx').on(table.isbn),
  }),
);

export const rentals = sqliteTable('rentals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  bookId: integer('book_id')
    .notNull()
    .references(() => books.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  rentedAt: integer('rented_at', { mode: 'timestamp_ms' })
    .$defaultFn(() => new Date())
    .notNull(),
  returnedAt: integer('returned_at', { mode: 'timestamp_ms' }),
});

export const usersRelations = relations(users, ({ many }) => ({
  rentals: many(rentals),
}));

export const booksRelations = relations(books, ({ many }) => ({
  rentals: many(rentals),
}));

export const rentalsRelations = relations(rentals, ({ one }) => ({
  user: one(users, {
    fields: [rentals.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [rentals.bookId],
    references: [books.id],
  }),
}));

export type UserRole = (typeof users.$inferSelect)['role'];
export type User = typeof users.$inferSelect;
export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
export type Rental = typeof rentals.$inferSelect;
