import styles from './EmptyBookList.module.css';

interface Props {
  hasFilters: boolean;
}

export function EmptyBookList({ hasFilters }: Props) {
  return (
    <tr>
      <td colSpan={4}>
        <div className={styles.empty}>
          <span className={styles.icon} aria-hidden="true">📚</span>
          {hasFilters ? (
            <>
              <p className={styles.heading}>No books match your search</p>
              <p className={styles.sub}>Try adjusting your search or filter.</p>
            </>
          ) : (
            <>
              <p className={styles.heading}>No books in the library yet</p>
              <p className={styles.sub}>Add the first book to get started.</p>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
