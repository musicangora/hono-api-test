import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { createApp } from '../../app';
import { db } from '../../db/index';
import { rentals } from '../../db/schema';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database';

const app = createApp({ enableLogger: false });

describe('rentals api', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    cleanup = resetTestDatabase();
    seedUsers();
    seedBooks();
  });

  afterEach(() => {
    cleanup?.();
  });

  test('x-user-id付きで貸出登録したとき、201で貸出情報が返る', async () => {
    const response = await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '3',
      },
      body: JSON.stringify({ bookId: 1 }),
    });

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      userId: 3,
      bookId: 1,
      returnedAt: null,
    });
  });

  test('複数ユーザーの貸出が存在するとき、自分の貸出一覧には自分の分だけ返る', async () => {
    await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '3',
      },
      body: JSON.stringify({ bookId: 1 }),
    });

    await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '2',
      },
      body: JSON.stringify({ bookId: 2 }),
    });

    const response = await app.request('http://localhost/api/rentals/my', {
      headers: {
        'x-user-id': '3',
      },
    });

    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({
      book: {
        id: 1,
      },
    });
  });

  test('未返却の貸出IDに対して返却したとき、returnedAt付きの貸出情報が返る', async () => {
    await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '3',
      },
      body: JSON.stringify({ bookId: 1 }),
    });

    const rental = db.select().from(rentals).get();
    const response = await app.request(`http://localhost/api/rentals/${rental?.id}/return`, {
      method: 'PUT',
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      id: rental?.id,
      returnedAt: expect.any(String),
    });
  });
});
