import { Button } from '../../../shared/components/Button';
import styles from './ErrorState.module.css';

interface Props {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: Props) {
  return (
    <tr>
      <td colSpan={4}>
        <div className={styles.error} role="alert">
          <span className={styles.icon} aria-hidden="true">⚠️</span>
          <p className={styles.message}>Failed to load books. Please try again.</p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      </td>
    </tr>
  );
}
