import { eq } from 'drizzle-orm';

import { db } from '../db/index';
import { users } from '../db/schema';

export const findUserById = (id: number) =>
  db.select().from(users).where(eq(users.id, id)).get();
