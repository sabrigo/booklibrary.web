import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/utils/renderWithProviders';
import { BookTable } from './BookTable';
import { Book, PagedResult } from '../models/book';

const noop = vi.fn();

const sampleBooks: Book[] = [
  { id: 1, title: 'Clean Code', owner: 'Robert Martin', availability: 'available' },
  { id: 2, title: 'Pragmatic Programmer', owner: 'David Thomas', availability: 'borrowed' },
];

const samplePaged: PagedResult<Book> = {
  items: sampleBooks,
  page: 1,
  pageSize: 20,
  totalCount: 2,
  totalPages: 1,
};

function renderTable(overrides: Partial<Parameters<typeof BookTable>[0]> = {}) {
  return renderWithProviders(
    <BookTable
      data={samplePaged}
      isLoading={false}
      isError={false}
      hasFilters={false}
      pendingId={null}
      onRetry={noop}
      onBorrow={noop}
      onReturn={noop}
      onDelete={noop}
      {...overrides}
    />
  );
}

describe('BookTable', () => {
  it('renders book rows', () => {
    renderTable();
    expect(screen.getByText('Clean Code')).toBeInTheDocument();
    expect(screen.getByText('Pragmatic Programmer')).toBeInTheDocument();
  });

  it('shows availability badge', () => {
    renderTable();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Borrowed')).toBeInTheDocument();
  });

  it('shows skeleton rows while loading', () => {
    renderTable({ data: undefined, isLoading: true });
    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();
    // skeleton rows are aria-hidden, so we check the table still renders
    expect(screen.queryByText('Clean Code')).not.toBeInTheDocument();
  });

  it('shows error state when isError', () => {
    renderTable({ data: undefined, isLoading: false, isError: true });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('shows empty-library message when no books and no filters', () => {
    renderTable({ data: { ...samplePaged, items: [], totalCount: 0 }, hasFilters: false });
    expect(screen.getByText(/no books in the library/i)).toBeInTheDocument();
  });

  it('shows no-results message when no books but filters active', () => {
    renderTable({ data: { ...samplePaged, items: [], totalCount: 0 }, hasFilters: true });
    expect(screen.getByText(/no books match/i)).toBeInTheDocument();
  });

  it('renders table with accessible label', () => {
    renderTable();
    expect(screen.getByRole('table', { name: /library books/i })).toBeInTheDocument();
  });

  it('shows borrow button for available books', () => {
    renderTable();
    expect(screen.getByRole('button', { name: /borrow "clean code"/i })).toBeInTheDocument();
  });

  it('shows return button for borrowed books', () => {
    renderTable();
    expect(screen.getByRole('button', { name: /return "pragmatic programmer"/i })).toBeInTheDocument();
  });
});
