'use client';

import { useId } from 'react';
import { m } from 'framer-motion';
import styles from './SegmentedControl.module.css';

interface SegmentedControlProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}

const THUMB_GLIDE = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const;

/**
 * Interrupteur à segments : la pastille laquée « coule » d'une option à l'autre
 * (layoutId Framer Motion, transform uniquement, sans rebond).
 */
export default function SegmentedControl<T extends string>({ value, options, onChange, label }: SegmentedControlProps<T>) {
  const thumbId = useId();

  return (
    <div
      className={styles.segmentedControl}
      role="radiogroup"
      aria-label={label}
      style={{ ['--segment-count' as string]: options.length }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            data-no-morph
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            className={`${styles.segmentOption} ${active ? styles.isActive : ''}`}
            onClick={() => onChange(option.value)}
          >
            {active && (
              <m.span layoutId={`segment-thumb-${thumbId}`} className={styles.segmentThumb} transition={THUMB_GLIDE} aria-hidden="true" />
            )}
            <span className={styles.segmentLabel}>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
