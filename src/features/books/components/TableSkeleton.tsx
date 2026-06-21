import styles from './TableSkeleton.module.css';

const SKELETON_ROWS = 5;

export function TableSkeleton() {
  return (
    <>
      {Array.from({ length: SKELETON_ROWS }).map((_, i) => (
        <tr key={i} aria-hidden="true">
          <td><span className={styles.cell} style={{ width: '60%' }} /></td>
          <td><span className={styles.cell} style={{ width: '40%' }} /></td>
          <td><span className={`${styles.cell} ${styles.badge}`} /></td>
          <td><span className={styles.cell} style={{ width: '80px' }} /></td>
        </tr>
      ))}
    </>
  );
}
