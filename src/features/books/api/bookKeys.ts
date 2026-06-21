import { BookSearchCriteria } from '../models/book';

export const bookKeys = {
  all: ['books'] as const,
  lists: () => [...bookKeys.all, 'list'] as const,
  list: (criteria: BookSearchCriteria) => [...bookKeys.lists(), criteria] as const,
  details: () => [...bookKeys.all, 'detail'] as const,
  detail: (id: number) => [...bookKeys.details(), id] as const,
};
