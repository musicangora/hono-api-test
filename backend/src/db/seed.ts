import { hashSync } from 'bcryptjs';
import { eq } from 'drizzle-orm';

import { db, sqlite } from './index.js';
import { books, users } from './schema.js';

const seedUsers = [
  { username: 'admin', password: 'admin', role: 'ADMIN' as const },
  { username: 'staff', password: 'staff', role: 'STAFF' as const },
  { username: 'user', password: 'user', role: 'USER' as const },
];

const seedBooks = [
  {
    title: 'ドメイン駆動設計入門',
    author: '成瀬 允宣',
    isbn: '9784798150727',
    publishedYear: 2020,
    description: 'アプリケーション設計の土台を学ぶためのサンプル蔵書です。',
  },
  {
    title: 'Real World HTTP',
    author: '大澤 文孝',
    isbn: '9784873119038',
    publishedYear: 2017,
    description: 'Web API 設計や HTTP の理解に役立つサンプル蔵書です。',
  },
  {
    title: 'TypeScriptとつくるWebアプリケーション',
    author: '吉田 真吾',
    isbn: '9784297127473',
    publishedYear: 2022,
    description: 'TypeScript を使った業務アプリ開発の参考書です。',
  },
];

for (const user of seedUsers) {
  const existing = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, user.username))
    .get();

  if (!existing) {
    db.insert(users)
      .values({
        username: user.username,
        passwordHash: hashSync(user.password, 10),
        role: user.role,
      })
      .run();
  }
}

for (const book of seedBooks) {
  const existing = db
    .select({ id: books.id })
    .from(books)
    .where(eq(books.isbn, book.isbn))
    .get();

  if (!existing) {
    db.insert(books).values(book).run();
  }
}

sqlite.close();
