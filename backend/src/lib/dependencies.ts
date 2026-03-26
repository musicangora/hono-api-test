import { createBooksRepository } from '../features/books/books.repository.js';
import { createBooksRouter } from '../features/books/books.routes.js';
import { createBooksService } from '../features/books/books.service.js';
import { createRentalsRepository } from '../features/rentals/rentals.repository.js';
import { createRentalsRouter } from '../features/rentals/rentals.routes.js';
import { createRentalsService } from '../features/rentals/rentals.service.js';
import { createUsersRepository } from '../features/users/users.repository.js';

export const createAppDependencies = () => {
  const usersRepository = createUsersRepository();
  const booksRepository = createBooksRepository();
  const rentalsRepository = createRentalsRepository();

  const booksService = createBooksService({
    booksRepository,
  });
  const rentalsService = createRentalsService({
    booksRepository,
    rentalsRepository,
    usersRepository,
  });

  return {
    repositories: {
      usersRepository,
      booksRepository,
      rentalsRepository,
    },
    services: {
      booksService,
      rentalsService,
    },
    routers: {
      booksRouter: createBooksRouter({ booksService }),
      rentalsRouter: createRentalsRouter({ rentalsService }),
    },
  };
};

export type AppDependencies = ReturnType<typeof createAppDependencies>;
