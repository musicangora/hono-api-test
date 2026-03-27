import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { ApiError } from '../../errors';
import {
  createRental,
  listRentals,
  listRentalsByUserId,
  returnRental,
} from '../rentals';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database';

describe('rentals service', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    cleanup = resetTestDatabase();
    seedUsers();
    seedBooks();
  });

  afterEach(() => {
    cleanup?.();
  });

  test('有効な利用者IDと書籍IDで貸出したとき、貸出情報を作成できる', () => {
    const created = createRental(3, 1);

    expect(created).toMatchObject({ userId: 3, bookId: 1 });
  });

  test('貸出データが存在するとき、一覧取得と利用者別一覧取得ができる', () => {
    createRental(3, 1);

    expect(listRentals()).toHaveLength(1);
    expect(listRentalsByUserId(3)).toHaveLength(1);
  });

  test('同じ書籍に未返却の貸出があるとき、追加貸出でApiErrorが送出される', () => {
    createRental(3, 1);

    expect(() => createRental(2, 1)).toThrowError(ApiError);
  });

  test('未返却の貸出を返却したとき、returnedAt付きの貸出情報が返る', () => {
    const created = createRental(3, 1);

    const returned = returnRental(created.id);
    expect(returned.returnedAt).toBeTruthy();
  });

  test('返却済みの貸出を再返却したとき、ApiErrorが送出される', () => {
    const created = createRental(3, 1);
    returnRental(created.id);

    expect(() => returnRental(created.id)).toThrowError(ApiError);
  });

  test.each([
    ['存在しない利用者ID', 999, 1],
    ['存在しない書籍ID', 3, 999],
  ])('%sで貸出したとき、ApiErrorが送出される', (_, userId, bookId) => {
    expect(() => createRental(userId, bookId)).toThrowError(ApiError);
  });
});
