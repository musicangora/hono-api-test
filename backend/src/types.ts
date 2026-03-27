import type { UserRole } from './db/schema';

export type AppBindings = {
  Variables: {
    requestId: string;
    actor: {
      userId: number;
      role: UserRole;
    };
  };
};
