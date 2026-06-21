import { Book, PagedResult } from '../models/book';
import { BookRow } from './BookRow';
import { TableSkeleton } from './TableSkeleton';
import { EmptyBookList } from './EmptyBookList';
import { ErrorState } from './ErrorState';
import styles from './BookTable.module.css';

interface Props {
  data: PagedResult<Book> | undefined;
  isLoading: boolean;
  isError: boolean;
  hasFilters: boolean;
  pendingId: number | null;
  onRetry: () => void;
  onBorrow: (id: number) => void;
  onReturn: (id: number) => void;
  onDelete: (book: Book) => void;
}

export function BookTable({
  data,
  isLoading,
  isError,
  hasFilters,
  pendingId,
  onRetry,
  onBorrow,
  onReturn,
  onDelete,
}: Props) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table} aria-label="Library books">
        <colgroup>
          <col className={styles.bookCol} />
          <col className={styles.ownerCol} />
          <col className={styles.availabilityCol} />
          <col className={styles.actionsCol} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={styles.th}>Book</th>
            <th scope="col" className={styles.th}>Owner</th>
            <th scope="col" className={styles.th}>Availability</th>
            <th scope="col" className={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading && <TableSkeleton />}
          {isError && <ErrorState onRetry={onRetry} />}
          {!isLoading && !isError && data?.items.length === 0 && (
            <EmptyBookList hasFilters={hasFilters} />
          )}
          {!isLoading && !isError && data?.items.map((book) => (
            <BookRow
              key={book.id}
              book={book}
              pendingId={pendingId}
              onBorrow={onBorrow}
              onReturn={onReturn}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
