import { Hono } from 'hono';

import type { AppBindings } from '../../types.js';
import { idParamSchema, rentalCreateSchema } from '../../validators.js';
import type { RentalsService } from './rentals.service.js';

type Dependencies = {
  rentalsService: RentalsService;
};

export const createRentalsRouter = ({ rentalsService }: Dependencies) => {
  const router = new Hono<AppBindings>();

  router.get('/', (c) => c.json(rentalsService.listRentals()));

  router.get('/my', (c) => {
    const actor = c.get('actor');
    return c.json(rentalsService.listRentalsByUserId(actor.userId));
  });

  router.post('/', async (c) => {
    const actor = c.get('actor');
    const payload = rentalCreateSchema.parse(await c.req.json());
    const userId = payload.userId ?? actor.userId;

    return c.json(rentalsService.createRental(userId, payload.bookId), 201);
  });

  router.put('/:id/return', (c) => {
    const { id } = idParamSchema.parse(c.req.param());
    return c.json(rentalsService.returnRental(id));
  });

  return router;
};
