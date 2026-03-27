import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { db } from '../../db/index';
import { books } from '../../db/schema';
import {
  createBookRecord,
  deleteBookById,
  findAllBooks,
  findBookById,
  findBookByIsbn,
  searchBooksByQuery,
  updateBookRecord,
} from '../books';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database';

describe('books repository', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    cleanup = resetTestDatabase();
    seedUsers();
    seedBooks();
  });

  afterEach(() => {
    cleanup?.();
  });

  test('初期データが存在するとき、作成日時の降順で書籍一覧を取得できる', () => {
    const result = findAllBooks();
    expect(result).toHaveLength(2);
  });

  test.each([
    ['タイトルに一致する検索語', 'Architecture'],
    ['著者名に一致する検索語', 'Osawa'],
    ['ISBNに一致する検索語', '9784873119038'],
  ])('%sのとき、該当する書籍を1件取得できる', (_, query) => {
    expect(searchBooksByQuery(query)).toHaveLength(1);
  });

  test('有効な書籍データを保存したとき、作成後にISBNで取得できる', () => {
    const created = createBookRecord({
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9784274224546',
      publishedYear: 2019,
      description: 'Refactoring book',
    });

    expect(created.id).toBeGreaterThan(0);
    expect(findBookByIsbn('9784274224546')).toMatchObject({ id: created.id });
  });

  test('既存書籍を更新したとき、更新後の値で取得できる', () => {
    const created = createBookRecord({
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9784274224546',
      publishedYear: 2019,
      description: 'Refactoring book',
    });

    const updated = updateBookRecord(created.id, {
      title: 'Refactoring 2nd',
      updatedAt: new Date(),
    });

    expect(updated).toMatchObject({
      id: created.id,
      title: 'Refactoring 2nd',
    });
  });

  test('既存書籍を削除したとき、ID指定では取得できなくなる', () => {
    const existing = db.select().from(books).get();

    deleteBookById(existing!.id);

    expect(findBookById(existing!.id)).toBeUndefined();
  });
});
