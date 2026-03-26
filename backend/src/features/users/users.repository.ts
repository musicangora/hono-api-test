import { eq } from 'drizzle-orm';

import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';

export const createUsersRepository = () => ({
  findById: (id: number) => db.select().from(users).where(eq(users.id, id)).get(),
});

export type UsersRepository = ReturnType<typeof createUsersRepository>;
