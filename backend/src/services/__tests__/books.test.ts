import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { ApiError } from '../../errors';
import {
  createBook,
  deleteBook,
  getBookById,
  searchBooks,
  updateBook,
} from '../books';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database';

describe('books service', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    cleanup = resetTestDatabase();
    seedUsers();
    seedBooks();
  });

  afterEach(() => {
    cleanup?.();
  });

  test('重複しないISBNで書籍を作成したとき、作成済み書籍が返る', () => {
    const created = createBook({
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9784274224546',
      publishedYear: 2019,
      description: 'Refactoring book',
    });

    expect(created).toMatchObject({ title: 'Refactoring' });
  });

  test('既存ISBNで書籍を作成したとき、ApiErrorが送出される', () => {
    expect(() =>
      createBook({
        title: 'Duplicate',
        author: 'Tester',
        isbn: '9784048930650',
      }),
    ).toThrowError(ApiError);
  });

  test('既存書籍IDを更新したとき、更新後の書籍情報を取得できる', () => {
    const updated = updateBook(1, {
      title: 'Updated Title',
      author: 'Robert C. Martin',
      isbn: '9784048930650',
      publishedYear: 2018,
      description: 'Updated',
    });

    expect(updated.title).toBe('Updated Title');
    expect(getBookById(1).title).toBe('Updated Title');
  });

  test('存在しない書籍IDを取得したとき、ApiErrorが送出される', () => {
    expect(() => getBookById(9999)).toThrowError(ApiError);
  });

  test('検索語に一致する書籍があるとき、該当書籍を取得できる', () => {
    expect(searchBooks('Architecture')).toHaveLength(1);
  });

  test('既存書籍を削除したとき、その後は取得できなくなる', () => {
    deleteBook(2);
    expect(() => getBookById(2)).toThrowError(ApiError);
  });
});
