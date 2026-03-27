import { createBooksController } from '../controllers/books.js';
import { createRentalsController } from '../controllers/rentals.js';
import { createBooksRepository } from '../repositories/books.js';
import { createRentalsRepository } from '../repositories/rentals.js';
import { createUsersRepository } from '../repositories/users.js';
import { createBooksRouter } from '../routes/books.js';
import { createRentalsRouter } from '../routes/rentals.js';
import { createBooksService } from '../services/books.js';
import { createRentalsService } from '../services/rentals.js';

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
  const booksController = createBooksController({
    booksService,
  });
  const rentalsController = createRentalsController({
    rentalsService,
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
    controllers: {
      booksController,
      rentalsController,
    },
    routers: {
      booksRouter: createBooksRouter({ booksController }),
      rentalsRouter: createRentalsRouter({ rentalsController }),
    },
  };
};

export type AppDependencies = ReturnType<typeof createAppDependencies>;
