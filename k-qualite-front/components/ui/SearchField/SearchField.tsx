'use client';

import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './SearchField.module.css';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  width?: string;
}

/** Champ de recherche : loupe, effacement rapide, libellé accessible. */
export default function SearchField({ value, onChange, placeholder, label, width }: SearchFieldProps) {
  return (
    <label className={styles.searchField} style={width ? { width } : undefined}>
      <span className={styles.srOnly}>{label}</span>
      <LuxeIcon name="search" size={17} className={styles.searchGlyph} />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={styles.searchInput}
      />
      {value && (
        <button type="button" data-no-morph className={styles.clearButton} onClick={() => onChange('')} aria-label="Effacer la recherche">
          <LuxeIcon name="close" size={14} />
        </button>
      )}
    </label>
  );
}
