import { Hono } from 'hono';

import {
  createRental,
  listMyRentals,
  listRentals,
  returnRental,
} from '../controllers/rentals';
import type { AppBindings } from '../types';

export const rentalsRouter = new Hono<AppBindings>();

rentalsRouter.get('/', listRentals);
rentalsRouter.get('/my', listMyRentals);
rentalsRouter.post('/', createRental);
rentalsRouter.put('/:id/return', returnRental);
