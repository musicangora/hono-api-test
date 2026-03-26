import type { UserRole } from './db/schema.js';

export type AppBindings = {
  Variables: {
    requestId: string;
    actor: {
      userId: number;
      role: UserRole;
    };
  };
};
