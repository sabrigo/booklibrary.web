import { ChangeEvent, useEffect, useRef, useState } from 'react';
import styles from './BookSearch.module.css';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const DEBOUNCE_MS = 300;

export function BookSearch({ value, onChange }: Props) {
  const [localValue, setLocalValue] = useState(value);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const trimmed = e.target.value;
    setLocalValue(trimmed);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      onChange(trimmed.trim());
    }, DEBOUNCE_MS);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className={styles.wrapper}>
      <label htmlFor="book-search" className={styles.label}>
        Book Search
      </label>
      <div className={styles.inputWrapper}>
        <span className={styles.icon} aria-hidden="true">🔍</span>
        <input
          id="book-search"
          type="search"
          value={localValue}
          onChange={handleChange}
          placeholder="Search by title..."
          className={styles.input}
          autoComplete="off"
        />
      </div>
    </div>
  );
}
