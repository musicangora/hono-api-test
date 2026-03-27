import { ApiError } from '../errors.js';
import type { BooksRepository } from '../repositories/books.js';
import type { RentalsRepository } from '../repositories/rentals.js';
import type { UsersRepository } from '../repositories/users.js';

type Dependencies = {
  usersRepository: UsersRepository;
  booksRepository: BooksRepository;
  rentalsRepository: RentalsRepository;
};

export const createRentalsService = ({
  usersRepository,
  booksRepository,
  rentalsRepository,
}: Dependencies) => ({
  listRentals: () => rentalsRepository.findAllDetailed(),

  listRentalsByUserId: (userId: number) => rentalsRepository.findAllByUserId(userId),

  createRental: (userId: number, bookId: number) => {
    const user = usersRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const book = booksRepository.findById(bookId);
    if (!book) {
      throw new ApiError(404, 'Book not found');
    }

    const activeRental = rentalsRepository.findActiveByBookId(bookId);
    if (activeRental) {
      throw new ApiError(409, 'Book is already rented');
    }

    return rentalsRepository.create(userId, bookId);
  },

  returnRental: (rentalId: number) => {
    const rental = rentalsRepository.findById(rentalId);
    if (!rental) {
      throw new ApiError(404, 'Rental not found');
    }

    if (rental.returnedAt) {
      throw new ApiError(409, 'Rental already returned');
    }

    return rentalsRepository.markReturned(rentalId);
  },
});

export type RentalsService = ReturnType<typeof createRentalsService>;
