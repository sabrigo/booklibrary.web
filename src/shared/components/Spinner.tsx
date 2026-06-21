import styles from './Spinner.module.css';

interface Props {
  size?: 'sm' | 'md';
  label?: string;
}

export function Spinner({ size = 'md', label = 'Loading' }: Props) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`${styles.spinner} ${styles[size]}`}
    />
  );
}
