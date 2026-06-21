import { ButtonHTMLAttributes } from 'react';
import { Spinner } from './Spinner';
import styles from './Button.module.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  pending?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  pending = false,
  disabled,
  children,
  className,
  ...rest
}: Props) {
  const isDisabled = disabled || pending;
  return (
    <button
      {...rest}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={[styles.btn, styles[variant], styles[size], className].filter(Boolean).join(' ')}
    >
      {pending && <Spinner size="sm" label="Processing" />}
      {children}
    </button>
  );
}
