import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createApp } from '../../app.js';
import { db } from '../../db/index.js';
import { rentals } from '../../db/schema.js';
import { resetTestDatabase, seedBooks, seedUsers } from '../../test-support/database.js';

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

  it('creates a rental using the request actor', async () => {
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

  it('rejects duplicate active rentals for the same book', async () => {
    await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '3',
      },
      body: JSON.stringify({ bookId: 1 }),
    });

    const response = await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '2',
      },
      body: JSON.stringify({ bookId: 1 }),
    });

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ message: 'Book is already rented' });
  });

  it('returns only the actor rentals on /my', async () => {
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

  it('returns a rented book', async () => {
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

  it('rejects returning an already returned rental', async () => {
    await app.request('http://localhost/api/rentals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-user-id': '3',
      },
      body: JSON.stringify({ bookId: 1 }),
    });

    const rental = db.select().from(rentals).get();
    await app.request(`http://localhost/api/rentals/${rental?.id}/return`, {
      method: 'PUT',
    });

    const response = await app.request(`http://localhost/api/rentals/${rental?.id}/return`, {
      method: 'PUT',
    });

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ message: 'Rental already returned' });
  });
});
