import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import {
  createRentalRecord,
  findActiveRentalByBookId,
  findAllRentalsDetailed,
  findRentalById,
  findRentalsByUserId,
  markRentalAsReturned,
} from '../rentals';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database';

describe('rentals repository', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    cleanup = resetTestDatabase();
    seedUsers();
    seedBooks();
  });

  afterEach(() => {
    cleanup?.();
  });

  test('貸出レコードを保存したとき、ID指定とユーザー指定の両方で取得できる', () => {
    const created = createRentalRecord(3, 1);

    expect(findRentalById(created.id)).toMatchObject({
      userId: 3,
      bookId: 1,
    });
    expect(findRentalsByUserId(3)).toHaveLength(1);
  });

  test('未返却の貸出があるとき、書籍IDから有効な貸出を取得できる', () => {
    createRentalRecord(3, 1);
    expect(findActiveRentalByBookId(1)).toBeTruthy();
  });

  test('貸出を返却済みに更新したとき、有効な貸出としては取得できなくなる', () => {
    const created = createRentalRecord(3, 1);
    const updated = markRentalAsReturned(created.id);

    expect(updated.returnedAt).toBeTruthy();
    expect(findActiveRentalByBookId(1)).toBeUndefined();
  });

  test('貸出データが存在するとき、書籍情報と利用者情報を含む一覧を取得できる', () => {
    createRentalRecord(3, 1);
    const rows = findAllRentalsDetailed();

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      user: { username: 'user' },
      book: { title: 'Clean Architecture' },
    });
  });
});
