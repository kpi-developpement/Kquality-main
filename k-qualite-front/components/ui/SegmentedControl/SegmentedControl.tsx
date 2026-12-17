'use client';

import styles from './SegmentedControl.module.css';

interface SegmentedControlProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}

/** Interrupteur à segments : un curseur doré glisse sous l'option active (transform). */
export default function SegmentedControl<T extends string>({ value, options, onChange, label }: SegmentedControlProps<T>) {
  const activeIndex = Math.max(0, options.findIndex((o) => o.value === value));

  return (
    <div
      className={styles.segmentedControl}
      role="radiogroup"
      aria-label={label}
      style={{ ['--segment-count' as string]: options.length, ['--segment-index' as string]: activeIndex }}
    >
      <span className={styles.segmentThumb} aria-hidden="true" />
      {options.map((option) => (
        <button
          data-no-morph
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={`${styles.segmentOption} ${option.value === value ? styles.isActive : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
