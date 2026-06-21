import { BookAvailability } from '../models/book';
import styles from './AvailabilityFilter.module.css';

type AvailabilityOption = BookAvailability | 'all';

interface Props {
  value: AvailabilityOption;
  onChange: (value: AvailabilityOption) => void;
}

const OPTIONS: { value: AvailabilityOption; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'borrowed', label: 'Borrowed' },
];

export function AvailabilityFilter({ value, onChange }: Props) {
  return (
    <div className={styles.wrapper}>
      <label htmlFor="availability-filter" className={styles.label}>
        Availability
      </label>
      <select
        id="availability-filter"
        value={value}
        onChange={(e) => onChange(e.target.value as AvailabilityOption)}
        className={styles.select}
      >
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
