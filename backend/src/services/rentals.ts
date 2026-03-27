import { ApiError } from '../errors.js';
import { findBookById } from '../repositories/books.js';
import {
  createRentalRecord,
  findActiveRentalByBookId,
  findAllRentalsDetailed,
  findRentalById,
  findRentalsByUserId,
  markRentalAsReturned,
} from '../repositories/rentals.js';
import { findUserById } from '../repositories/users.js';

export const listRentals = () => findAllRentalsDetailed();

export const listRentalsByUserId = (userId: number) => findRentalsByUserId(userId);

export const createRental = (userId: number, bookId: number) => {
  const user = findUserById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const book = findBookById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }

  const activeRental = findActiveRentalByBookId(bookId);
  if (activeRental) {
    throw new ApiError(409, 'Book is already rented');
  }

  return createRentalRecord(userId, bookId);
};

export const returnRental = (rentalId: number) => {
  const rental = findRentalById(rentalId);
  if (!rental) {
    throw new ApiError(404, 'Rental not found');
  }

  if (rental.returnedAt) {
    throw new ApiError(409, 'Rental already returned');
  }

  return markRentalAsReturned(rentalId);
};
