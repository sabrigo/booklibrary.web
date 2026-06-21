import { http, HttpResponse } from 'msw';
import { mockBooks, mockPagedResponse } from '../fixtures/books';

export const handlers = [
  http.get('/api/books/search', ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search') ?? '';
    const availability = url.searchParams.get('availability');
    const page = parseInt(url.searchParams.get('page') ?? '1', 10);
    const pageSize = parseInt(url.searchParams.get('pageSize') ?? '20', 10);

    let filtered = [...mockBooks];
    if (search) {
      filtered = filtered.filter((b) =>
        b.title.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (availability === 'available' || availability === 'borrowed') {
      filtered = filtered.filter((b) => b.availability === availability);
    }

    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    return HttpResponse.json(
      mockPagedResponse(items, page, pageSize, filtered.length, totalPages)
    );
  }),

  http.post('/api/book', async ({ request }) => {
    const body = (await request.json()) as {
      title: string;
      author: string;
      isbn: string;
      publishedDate: string;
    };
    const newBook = {
      id: Date.now(),
      title: body.title,
      author: body.author,
      isbn: body.isbn,
      publishedDate: body.publishedDate,
      availability: 'available',
    };
    mockBooks.push(newBook);
    return HttpResponse.json(newBook, { status: 201 });
  }),

  http.post('/api/book/:id/borrow', ({ params }) => {
    const id = Number(params['id']);
    const book = mockBooks.find((b) => b.id === id);
    if (!book) return HttpResponse.json({ title: 'Not Found' }, { status: 404 });
    if (book.availability === 'borrowed') {
      return HttpResponse.json(
        { title: 'Conflict', detail: 'Book is already borrowed' },
        { status: 409 }
      );
    }
    book.availability = 'borrowed';
    return HttpResponse.json({ ...book });
  }),

  http.post('/api/book/:id/return', ({ params }) => {
    const id = Number(params['id']);
    const book = mockBooks.find((b) => b.id === id);
    if (!book) return HttpResponse.json({ title: 'Not Found' }, { status: 404 });
    if (book.availability === 'available') {
      return HttpResponse.json(
        { title: 'Conflict', detail: 'Book is already available' },
        { status: 409 }
      );
    }
    book.availability = 'available';
    return HttpResponse.json({ ...book });
  }),

  http.delete('/api/book/:id', ({ params }) => {
    const id = Number(params['id']);
    const idx = mockBooks.findIndex((b) => b.id === id);
    if (idx === -1) return HttpResponse.json({ title: 'Not Found' }, { status: 404 });
    mockBooks.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
