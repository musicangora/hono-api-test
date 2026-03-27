import { Hono } from 'hono';

import { rentalsController } from '../controllers/rentals.js';
import type { AppBindings } from '../types.js';

export const rentalsRouter = new Hono<AppBindings>();

rentalsRouter.get('/', rentalsController.list);
rentalsRouter.get('/my', rentalsController.listMine);
rentalsRouter.post('/', rentalsController.create);
rentalsRouter.put('/:id/return', rentalsController.returnBook);
