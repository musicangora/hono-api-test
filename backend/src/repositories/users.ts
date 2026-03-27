import { eq } from 'drizzle-orm';

import { db } from '../db/index.js';
import { users } from '../db/schema.js';

export const findUserById = (id: number) =>
  db.select().from(users).where(eq(users.id, id)).get();
