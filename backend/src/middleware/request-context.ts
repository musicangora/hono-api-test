import { createMiddleware } from 'hono/factory';

import { env } from '../config.js';
import type { AppBindings } from '../types.js';

const DEFAULT_ROLE = 'USER' as const;

export const requestContextMiddleware = createMiddleware<AppBindings>(async (c, next) => {
  const requestId =
    c.req.header('x-request-id') ?? crypto.randomUUID();

  c.set('requestId', requestId);

  const userIdHeader = c.req.header('x-user-id');
  const roleHeader = c.req.header('x-user-role');
  const parsedUserId = userIdHeader ? Number(userIdHeader) : env.DEFAULT_USER_ID;

  c.set('actor', {
    userId: Number.isInteger(parsedUserId) && parsedUserId > 0 ? parsedUserId : env.DEFAULT_USER_ID,
    role:
      roleHeader === 'ADMIN' || roleHeader === 'STAFF' || roleHeader === 'USER'
        ? roleHeader
        : DEFAULT_ROLE,
  });

  c.header('x-request-id', requestId);

  await next();
});
