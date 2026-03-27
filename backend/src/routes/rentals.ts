import { Hono } from 'hono';

import type { RentalsController } from '../controllers/rentals.js';
import type { AppBindings } from '../types.js';

type Dependencies = {
  rentalsController: RentalsController;
};

export const createRentalsRouter = ({ rentalsController }: Dependencies) => {
  const router = new Hono<AppBindings>();

  router.get('/', rentalsController.list);
  router.get('/my', rentalsController.listMine);
  router.post('/', rentalsController.create);
  router.put('/:id/return', rentalsController.returnBook);

  return router;
};
