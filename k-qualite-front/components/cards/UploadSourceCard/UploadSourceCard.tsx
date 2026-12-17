'use client';

import { useRef, useState } from 'react';
import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import type { CardTone } from '@/components/cards/cardTones';
import styles from './UploadSourceCard.module.css';

interface UploadSourceCardProps {
  icon: LuxeIconName;
  title: string;
  hint: string;
  accept: string;
  tone?: CardTone;
  disabled?: boolean;
  onFile: (file: File) => void;
}

/** Carte d'import : cliquer ou déposer un fichier. Le survol "ouvre" la carte (sceau qui monte, flèche qui s'anime). */
export default function UploadSourceCard({ icon, title, hint, accept, tone = 'gold', disabled = false, onFile }: UploadSourceCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const extensions = accept.split(',').map((ext) => ext.trim().replace('.', '').toUpperCase()).join(' · ');

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={`Importer : ${title}`}
      className={`${styles.uploadSourceCard} ${styles[tone]} ${isDragging ? styles.isDragging : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && !disabled) onFile(file);
      }}
    >
      <span className={styles.sourceSeal}>
        <LuxeIcon name={icon} size={22} />
      </span>
      <span className={styles.sourceTitle}>{title}</span>
      <span className={styles.sourceHint}>{hint}</span>
      <span className={styles.sourceFooter}>
        <span className={styles.sourceFormats}>{extensions}</span>
        <span className={styles.sourceArrow} aria-hidden="true">
          <LuxeIcon name="upload" size={15} />
        </span>
      </span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className={styles.hiddenInput}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
