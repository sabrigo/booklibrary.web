import { Book } from '../models/book';
import { Button } from '@/shared/components/Button.tsx';
import styles from './BookActions.module.css';

interface Props {
  book: Book;
  pendingId: number | null;
  onBorrow: (id: number) => void;
  onReturn: (id: number) => void;
  onDelete: (book: Book) => void;
}

export function BookActions({ book, pendingId, onBorrow, onReturn, onDelete }: Props) {
  const isPending = pendingId === book.id;

  return (
    <div className={styles.actions}>
      {book.availability === 'available' ? (
        <Button
          variant="secondary"
          size="sm"
          className={styles.statusAction}
          disabled={isPending}
          onClick={() => onBorrow(book.id)}
          aria-label={`Borrow "${book.title}"`}
        >
          Borrow
        </Button>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          className={styles.statusAction}
          disabled={isPending}
          onClick={() => onReturn(book.id)}
          aria-label={`Return "${book.title}"`}
        >
          Return
        </Button>
      )}
      <Button
        variant="danger"
        size="sm"
        disabled={isPending}
        onClick={() => onDelete(book)}
        aria-label={`Delete "${book.title}"`}
      >
        Delete
      </Button>
    </div>
  );
}
