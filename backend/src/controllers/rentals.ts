import type { Context } from 'hono';

import {
  createRental as createRentalService,
  listRentals as listRentalsService,
  listRentalsByUserId,
  returnRental as returnRentalService,
} from '../services/rentals.js';
import type { AppBindings } from '../types.js';
import { idParamSchema, rentalCreateSchema } from '../validators.js';

export const listRentals = (c: Context<AppBindings>) => c.json(listRentalsService());

export const listMyRentals = (c: Context<AppBindings>) => {
  const actor = c.get('actor');
  return c.json(listRentalsByUserId(actor.userId));
};

export const createRental = async (c: Context<AppBindings>) => {
  const actor = c.get('actor');
  const payload = rentalCreateSchema.parse(await c.req.json());
  const userId = payload.userId ?? actor.userId;

  return c.json(createRentalService(userId, payload.bookId), 201);
};

export const returnRental = (c: Context<AppBindings>) => {
  const { id } = idParamSchema.parse(c.req.param());
  return c.json(returnRentalService(id));
};
