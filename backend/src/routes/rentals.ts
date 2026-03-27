import { Hono } from 'hono';

import {
  createRental,
  listMyRentals,
  listRentals,
  returnRental,
} from '../controllers/rentals.js';
import type { AppBindings } from '../types.js';

export const rentalsRouter = new Hono<AppBindings>();

rentalsRouter.get('/', listRentals);
rentalsRouter.get('/my', listMyRentals);
rentalsRouter.post('/', createRental);
rentalsRouter.put('/:id/return', returnRental);
