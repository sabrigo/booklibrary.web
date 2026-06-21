import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';
import styles from './FormField.module.css';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  id: string;
  children?: ReactNode;
}

export const FormField = forwardRef<HTMLInputElement, Props>(
  ({ label, error, id, children, ...inputProps }, ref) => {
    const errorId = `${id}-error`;
    return (
      <div className={styles.field}>
        <label htmlFor={id} className={styles.label}>
          {label}
          {inputProps.required && <span aria-hidden="true"> *</span>}
        </label>
        {children ?? (
          <input
            {...inputProps}
            ref={ref}
            id={id}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={!!error}
            className={[styles.input, error ? styles.inputError : ''].filter(Boolean).join(' ')}
          />
        )}
        {error && (
          <span id={errorId} role="alert" className={styles.error}>
            {error}
          </span>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';
