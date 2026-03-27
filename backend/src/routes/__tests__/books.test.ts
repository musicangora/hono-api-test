import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { createApp } from '../../app';
import { db } from '../../db/index';
import { books } from '../../db/schema';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database';

const app = createApp({ enableLogger: false });

describe('books api', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    cleanup = resetTestDatabase();
    seedUsers();
    seedBooks();
  });

  afterEach(() => {
    cleanup?.();
  });

  test('初期データが存在するとき、書籍一覧が2件返る', async () => {
    const response = await app.request('http://localhost/api/books');

    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toHaveLength(2);
    expect(body[0]).toMatchObject({
      title: expect.any(String),
      author: expect.any(String),
      isbn: expect.any(String),
    });
  });

  test('有効な書籍情報をPOSTしたとき、201で作成済み書籍が返る', async () => {
    const response = await app.request('http://localhost/api/books', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        title: 'Designing Data-Intensive Applications',
        author: 'Martin Kleppmann',
        isbn: '9784873118703',
        publishedYear: 2018,
        description: 'DDIA',
      }),
    });

    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject({
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '9784873118703',
    });
  });

  test('既存書籍IDに対してPUTしたとき、更新後の書籍情報が返る', async () => {
    const existing = db.select().from(books).get();

    const response = await app.request(`http://localhost/api/books/${existing?.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        title: 'Updated Title',
        author: 'Updated Author',
        isbn: '9784048930650',
        publishedYear: 2024,
        description: 'Updated',
      }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      id: existing?.id,
      title: 'Updated Title',
      author: 'Updated Author',
      publishedYear: 2024,
    });
  });
});
