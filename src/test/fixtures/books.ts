export interface BookDto {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publishedDate: string;
  availability: string;
}

const initialBooks: BookDto[] = [
  { id: 1, title: 'Clean Code', author: 'Robert Martin', isbn: '978-0132350884', publishedDate: '2008-08-01', availability: 'available' },
  { id: 2, title: 'The Pragmatic Programmer', author: 'David Thomas', isbn: '978-0135957059', publishedDate: '2019-09-23', availability: 'borrowed' },
  { id: 3, title: 'Design Patterns', author: 'Gang of Four', isbn: '978-0201633610', publishedDate: '1994-10-31', availability: 'available' },
];

export let mockBooks: BookDto[] = initialBooks.map((b) => ({ ...b }));

export function resetMockBooks() {
  mockBooks = initialBooks.map((b) => ({ ...b }));
}

export function mockPagedResponse(
  items: BookDto[],
  page: number,
  pageSize: number,
  totalCount: number,
  totalPages: number
) {
  return { items, page, pageSize, totalCount, totalPages };
}
