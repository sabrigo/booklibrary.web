import { Book } from '../models/book';
import { BookActions } from './BookActions';
import styles from './BookRow.module.css';

interface Props {
  book: Book;
  pendingId: number | null;
  onBorrow: (id: number) => void;
  onReturn: (id: number) => void;
  onDelete: (book: Book) => void;
}

export function BookRow({ book, pendingId, onBorrow, onReturn, onDelete }: Props) {
  const isAvailable = book.availability === 'available';
  return (
    <tr className={styles.row}>
      <td className={styles.cell}>{book.title}</td>
      <td className={styles.cell}>{book.owner}</td>
      <td className={styles.cell}>
        <span
          className={`${styles.badge} ${isAvailable ? styles.available : styles.borrowed}`}
          aria-label={`Availability: ${isAvailable ? 'available' : 'borrowed'}`}
        >
          <span aria-hidden="true">{isAvailable ? '✓' : '✕'}</span>
          {isAvailable ? 'Available' : 'Borrowed'}
        </span>
      </td>
      <td className={styles.cell}>
        <BookActions
          book={book}
          pendingId={pendingId}
          onBorrow={onBorrow}
          onReturn={onReturn}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}
