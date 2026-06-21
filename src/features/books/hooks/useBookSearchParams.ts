import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookAvailability, BookSearchCriteria } from '../models/book';

const DEFAULT_PAGE_SIZE = 1;

function parseAvailability(value: string | null): BookAvailability | 'all' {
  if (value === 'available' || value === 'borrowed') return value;
  return 'all';
}

function parsePage(value: string | null): number {
  const n = parseInt(value ?? '1', 10);
  return isNaN(n) || n < 1 ? 1 : n;
}

export interface BookSearchParamsResult {
  criteria: BookSearchCriteria;
  setSearch: (search: string) => void;
  setAvailability: (availability: BookAvailability | 'all') => void;
  setPage: (page: number) => void;
}

export function useBookSearchParams(): BookSearchParamsResult {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') ?? '';
  const availability = parseAvailability(searchParams.get('availability'));
  const page = parsePage(searchParams.get('page'));
  const pageSize = DEFAULT_PAGE_SIZE;

  const criteria: BookSearchCriteria = { search, availability, page, pageSize };

  const setSearch = useCallback(
    (newSearch: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (newSearch) next.set('search', newSearch);
          else next.delete('search');
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setAvailability = useCallback(
    (newAvailability: BookAvailability | 'all') => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (newAvailability === 'all') next.delete('availability');
          else next.set('availability', newAvailability);
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setPage = useCallback(
    (newPage: number) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(newPage));
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  return { criteria, setSearch, setAvailability, setPage };
}
