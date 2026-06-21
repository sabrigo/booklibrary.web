import { apiClient } from '@/shared/api/apiClient.ts';
import {
  Book,
  BookSearchCriteria,
  PagedResult,
  PagedBooksResponseDto,
  mapBookResponse,
} from '../models/book';

interface BookResponseDto {
  id: number;
  title: string | null;
  author: string | null;
  isbn: string | null;
  publishedDate: string;
  availability: string;
}

interface AddBookRequest {
  title: string;
  author: string;
  isbn: string;
  publishedDate: string;
}

export async function searchBooks(
  criteria: BookSearchCriteria,
  signal?: AbortSignal
): Promise<PagedResult<Book>> {
  const params = new URLSearchParams();
  if (criteria.search) params.set('search', criteria.search);
  if (criteria.availability && criteria.availability !== 'all') {
    params.set('availability', criteria.availability);
  }
  params.set('page', String(criteria.page));
  params.set('pageSize', String(criteria.pageSize));

  const query = params.toString();
  const path = `/books/search${query ? `?${query}` : ''}`;
  const dto = await apiClient.get<PagedBooksResponseDto>(path, signal);

  return {
    items: dto.items.map(mapBookResponse),
    page: dto.page,
    pageSize: dto.pageSize,
    totalCount: dto.totalCount,
    totalPages: dto.totalPages,
  };
}

export async function addBook(values: {
  title: string;
  owner: string;
  isbn: string;
  publishedDate: string;
}): Promise<Book> {
  const request: AddBookRequest = {
    title: values.title,
    author: values.owner,
    isbn: values.isbn,
    publishedDate: values.publishedDate,
  };
  const dto = await apiClient.post<BookResponseDto>('/book', request);
  return mapBookResponse(dto);
}

export async function borrowBook(id: number): Promise<Book> {
  const dto = await apiClient.post<BookResponseDto>(`/book/${id}/borrow`);
  return mapBookResponse(dto);
}

export async function returnBook(id: number): Promise<Book> {
  const dto = await apiClient.post<BookResponseDto>(`/book/${id}/return`);
  return mapBookResponse(dto);
}

export async function deleteBook(id: number): Promise<void> {
  await apiClient.delete<void>(`/book/${id}`);
}
