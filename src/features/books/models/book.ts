export type BookAvailability = 'available' | 'borrowed';

export interface Book {
  id: number;
  title: string;
  owner: string;
  availability: BookAvailability;
}

export interface BookSearchCriteria {
  search?: string;
  availability?: BookAvailability | 'all';
  page: number;
  pageSize: number;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface AddBookFormValues {
  title: string;
  owner: string;
  isbn: string;
  publishedDate: string;
}

interface BookResponseDto {
  id: number;
  title: string | null;
  author: string | null;
  isbn: string | null;
  publishedDate: string;
  availability: string;
}

export function mapBookResponse(dto: BookResponseDto): Book {
  return {
    id: dto.id,
    title: dto.title ?? '',
    owner: dto.author ?? '',
    availability: dto.availability === 'borrowed' ? 'borrowed' : 'available',
  };
}

export interface PagedBooksResponseDto {
  items: BookResponseDto[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
