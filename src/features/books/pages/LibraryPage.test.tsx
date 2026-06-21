import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderWithProviders } from '@/test/utils/renderWithProviders.tsx';
import { server } from '@/test/mocks/server.ts';
import { LibraryPage } from './LibraryPage';

function setup(initialUrl = '/library') {
  const user = userEvent.setup();
  renderWithProviders(<LibraryPage />, { initialEntries: [initialUrl] });
  return { user };
}

describe('LibraryPage', () => {
  it('loads and displays books', async () => {
    setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());
    expect(screen.getByText('Robert Martin')).toBeInTheDocument();
  });

  it('paginates through books', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /next page/i }));

    await waitFor(() =>
      expect(screen.getByText('The Pragmatic Programmer')).toBeInTheDocument()
    );
    expect(screen.queryByText('Clean Code')).not.toBeInTheDocument();
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous page/i })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: /previous page/i }));

    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());
    expect(screen.queryByText('The Pragmatic Programmer')).not.toBeInTheDocument();
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('shows table skeleton initially', () => {
    setup();
    expect(screen.getByRole('table', { name: /library books/i })).toBeInTheDocument();
  });

  it('shows empty state when no books exist', async () => {
    server.use(
      http.get('/api/books/search', () =>
        HttpResponse.json({ items: [], page: 1, pageSize: 20, totalCount: 0, totalPages: 1 })
      )
    );
    setup();
    await waitFor(() => expect(screen.getByText(/no books in the library/i)).toBeInTheDocument());
  });

  it('shows error state and retry button on fetch failure', async () => {
    server.use(
      http.get('/api/books/search', () => HttpResponse.json({ title: 'Error' }, { status: 500 }))
    );
    setup();
    await waitFor(() => expect(screen.getByText(/failed to load/i)).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('updates search results after debounce', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    const searchInput = screen.getByRole('searchbox', { name: /book search/i });
    await user.type(searchInput, 'Clean');

    await waitFor(
      () => {
        expect(screen.queryByText('The Pragmatic Programmer')).not.toBeInTheDocument();
        expect(screen.getByText('Clean Code')).toBeInTheDocument();
      },
      { timeout: 1500 }
    );
  });

  it('filters by availability — shows only borrowed books', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    const filter = screen.getByRole('combobox', { name: /availability/i });
    await user.selectOptions(filter, 'borrowed');

    await waitFor(
      () => {
        expect(screen.queryByText('Clean Code')).not.toBeInTheDocument();
        expect(screen.getByText('The Pragmatic Programmer')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('opens Add Book dialog when button clicked', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /add new book/i }));
    expect(screen.getByRole('dialog', { name: /add book/i })).toBeInTheDocument();
  });

  it('adds a book successfully and closes dialog', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /add new book/i }));
    const dialog = screen.getByRole('dialog');

    await user.type(within(dialog).getByLabelText(/title/i), 'New Book');
    await user.type(within(dialog).getByLabelText(/owner/i), 'Author Name');
    await user.type(within(dialog).getByLabelText(/isbn/i), '123-456');
    await user.type(within(dialog).getByLabelText(/published date/i), '2024-01-01');

    await user.click(within(dialog).getByRole('button', { name: /add book/i }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('shows field validation errors when submitting empty form', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /add new book/i }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: /add book/i }));

    await waitFor(() =>
      expect(within(dialog).getByText(/title is required/i)).toBeInTheDocument()
    );
    expect(within(dialog).getByText(/owner is required/i)).toBeInTheDocument();
  });

  it('borrows an available book', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /borrow "clean code"/i }));

    await waitFor(
      () =>
        expect(
          screen.queryByRole('button', { name: /borrow "clean code"/i })
        ).not.toBeInTheDocument(),
      { timeout: 3000 }
    );
    expect(screen.getByRole('button', { name: /return "clean code"/i })).toBeInTheDocument();
  });

  it('updates a borrowed book without refetching search results', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());
    fetchSpy.mockClear();

    await user.click(screen.getByRole('button', { name: /borrow "clean code"/i }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /return "clean code"/i })).toBeInTheDocument()
    );
    expect(
      fetchSpy.mock.calls.filter(([input]) => String(input).includes('/api/books/search'))
    ).toHaveLength(0);

    fetchSpy.mockRestore();
  });

  it('returns a borrowed book', async () => {
    const { user } = setup();
    const searchInput = screen.getByRole('searchbox', { name: /book search/i });
    await user.type(searchInput, 'The pragmatic programmer');

    await waitFor(() => expect(screen.getByText('The Pragmatic Programmer')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /return "the pragmatic programmer"/i }));

    await waitFor(
      () =>
        expect(
          screen.queryByRole('button', { name: /return "the pragmatic programmer"/i })
        ).not.toBeInTheDocument(),
      { timeout: 3000 }
    );
    expect(
      screen.getByRole('button', { name: /borrow "the pragmatic programmer"/i })
    ).toBeInTheDocument();
  });

  it('shows delete confirmation dialog with book title', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /delete "clean code"/i }));
    const dialog = screen.getByRole('dialog', { name: /delete book/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/clean code/i)).toBeInTheDocument();
  });

  it('deletes a book after confirmation', async () => {
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /delete "clean code"/i }));
    const dialog = screen.getByRole('dialog', { name: /delete book/i });
    await user.click(within(dialog).getByRole('button', { name: /^delete$/i }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.queryByText('Clean Code')).not.toBeInTheDocument());
  });

  it('removes a deleted book without refetching search results', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { user } = setup();
    await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument());
    fetchSpy.mockClear();

    await user.click(screen.getByRole('button', { name: /delete "clean code"/i }));
    const dialog = screen.getByRole('dialog', { name: /delete book/i });
    await user.click(within(dialog).getByRole('button', { name: /^delete$/i }));

    await waitFor(() => expect(screen.queryByText('Clean Code')).not.toBeInTheDocument());
    expect(
      fetchSpy.mock.calls.filter(([input]) => String(input).includes('/api/books/search'))
    ).toHaveLength(0);

    fetchSpy.mockRestore();
  });

  it('Add Book button has accessible label', async () => {
    setup();
    expect(screen.getByRole('button', { name: /add new book/i })).toBeInTheDocument();
  });
});
