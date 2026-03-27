import type { Context } from 'hono';

import { rentalsService } from '../services/rentals.js';
import type { AppBindings } from '../types.js';
import { idParamSchema, rentalCreateSchema } from '../validators.js';

export const rentalsController = {
  list: (c: Context<AppBindings>) => c.json(rentalsService.listRentals()),

  listMine: (c: Context<AppBindings>) => {
    const actor = c.get('actor');
    return c.json(rentalsService.listRentalsByUserId(actor.userId));
  },

  create: async (c: Context<AppBindings>) => {
    const actor = c.get('actor');
    const payload = rentalCreateSchema.parse(await c.req.json());
    const userId = payload.userId ?? actor.userId;

    return c.json(rentalsService.createRental(userId, payload.bookId), 201);
  },

  returnBook: (c: Context<AppBindings>) => {
    const { id } = idParamSchema.parse(c.req.param());
    return c.json(rentalsService.returnRental(id));
  },
};
