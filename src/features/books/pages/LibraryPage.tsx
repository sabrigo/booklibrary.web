import { useState } from 'react';
import { Book } from '../models/book';
import { useBookSearchParams } from '../hooks/useBookSearchParams';
import { useBooksQuery, useBorrowBookMutation, useDeleteBookMutation, useReturnBookMutation } from '../api/bookQueries';
import { BookSearch } from '../components/BookSearch';
import { AvailabilityFilter } from '../components/AvailabilityFilter';
import { BookTable } from '../components/BookTable';
import { Pagination } from '../components/Pagination';
import { AddBookDialog } from '../components/AddBookDialog';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog.tsx';
import { Button } from '@/shared/components/Button.tsx';
import styles from './LibraryPage.module.css';

export function LibraryPage() {
  const { criteria, setSearch, setAvailability, setPage } = useBookSearchParams();
  const { data, isLoading, isError, refetch } = useBooksQuery(criteria);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const borrowMutation = useBorrowBookMutation();
  const returnMutation = useReturnBookMutation();
  const deleteMutation = useDeleteBookMutation();

  const hasFilters = !!(criteria.search || (criteria.availability && criteria.availability !== 'all'));

  const handleBorrow = async (id: number) => {
    setPendingId(id);
    try {
      await borrowMutation.mutateAsync(id);
    } finally {
      setPendingId(null);
    }
  };

  const handleReturn = async (id: number) => {
    setPendingId(id);
    try {
      await returnMutation.mutateAsync(id);
    } finally {
      setPendingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // error stays visible in ConfirmDialog pending state
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>Library</h1>

        <div className={styles.toolbar}>
          <div className={styles.filters}>
            <BookSearch value={criteria.search ?? ''} onChange={setSearch} />
            <AvailabilityFilter value={criteria.availability ?? 'all'} onChange={setAvailability} />
          </div>
        </div>

        <div aria-live="polite" aria-atomic="false" className={styles.tableSection}>
          <BookTable
            data={data}
            isLoading={isLoading}
            isError={isError}
            hasFilters={hasFilters}
            pendingId={pendingId}
            onRetry={() => refetch()}
            onBorrow={handleBorrow}
            onReturn={handleReturn}
            onDelete={setDeleteTarget}
          />
        </div>

        {data && data.totalPages > 1 && (
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <Button
        variant="primary"
        className={styles.addBtn}
        onClick={() => setAddDialogOpen(true)}
        aria-label="Add new book"
      >
        + Add Book
      </Button>

      <AddBookDialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} />

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Book"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        pending={deleteMutation.isPending}
      />
    </main>
  );
}
