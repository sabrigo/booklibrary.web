import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Book, BookSearchCriteria, PagedResult } from '../models/book';
import { addBook, borrowBook, deleteBook, returnBook, searchBooks } from './bookApi';
import { bookKeys } from './bookKeys';

function updateBookInCachedLists(queryClient: QueryClient, updatedBook: Book) {
  const listQueries = queryClient.getQueryCache().findAll({ queryKey: bookKeys.lists() });

  for (const query of listQueries) {
    const criteria = query.queryKey[2] as BookSearchCriteria | undefined;
    queryClient.setQueryData<PagedResult<Book>>(query.queryKey, (current) => {
      if (!current?.items.some((book) => book.id === updatedBook.id)) {
        return current;
      }

      // NOTE: This mirrors the server-side filtering logic in SearchBooksQuery.
      // If filtering criteria expand, update both here and the server handler.

      const shouldRemainVisible =
        !criteria?.availability ||
        criteria.availability === 'all' ||
        criteria.availability === updatedBook.availability;

      if (shouldRemainVisible) {
        return {
          ...current,
          items: current.items.map((book) => (book.id === updatedBook.id ? updatedBook : book)),
        };
      }

      const totalCount = Math.max(0, current.totalCount - 1);
      return {
        ...current,
        items: current.items.filter((book) => book.id !== updatedBook.id),
        totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / current.pageSize)),
      };
    });
  }
}

function removeBookFromCachedLists(queryClient: QueryClient, deletedBookId: number) {
  const listQueries = queryClient.getQueryCache().findAll({ queryKey: bookKeys.lists() });

  for (const query of listQueries) {
    queryClient.setQueryData<PagedResult<Book>>(query.queryKey, (current) => {
      if (!current?.items.some((book) => book.id === deletedBookId)) {
        return current;
      }

      const totalCount = Math.max(0, current.totalCount - 1);
      return {
        ...current,
        items: current.items.filter((book) => book.id !== deletedBookId),
        totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / current.pageSize)),
      };
    });
  }
}

export function useBooksQuery(criteria: BookSearchCriteria) {
  return useQuery({
    queryKey: bookKeys.list(criteria),
    queryFn: ({ signal }) => searchBooks(criteria, signal),
  });
}

export function useAddBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
    },
  });
}

export function useBorrowBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => borrowBook(id),
    onSuccess: (book) => {
      updateBookInCachedLists(queryClient, book);
    },
  });
}

export function useReturnBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => returnBook(id),
    onSuccess: (book) => {
      updateBookInCachedLists(queryClient, book);
    },
  });
}

export function useDeleteBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteBook(id),
    onSuccess: (_data, deletedBookId) => {
      removeBookFromCachedLists(queryClient, deletedBookId);
    },
  });
}
