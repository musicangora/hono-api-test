import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createApp } from '../../app.js';
import { db } from '../../db/index.js';
import { books } from '../../db/schema.js';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database.js';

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

  it('lists seeded books', async () => {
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

  it('creates a book', async () => {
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

  it('rejects duplicate isbn on create', async () => {
    const response = await app.request('http://localhost/api/books', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        title: 'Duplicate',
        author: 'Tester',
        isbn: '9784048930650',
      }),
    });

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ message: 'ISBN already exists' });
  });

  it('updates an existing book', async () => {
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

  it('returns 404 for a missing book', async () => {
    const response = await app.request('http://localhost/api/books/9999');

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ message: 'Book not found' });
  });
});
