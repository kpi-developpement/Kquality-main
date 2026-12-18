'use client';

import { useRef, useState } from 'react';
import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import type { CardTone } from '@/components/cards/cardTones';
import styles from './FileTrayCard.module.css';

interface FileTrayCardProps {
  icon: LuxeIconName;
  title: string;
  hint: string;
  accept: string;
  index: number;
  tone?: CardTone;
  disabled?: boolean;
  onFile: (file: File) => void;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];

/**
 * Carte d'import « classeur » : un onglet numéroté, trois feuilles rangées derrière
 * la chemise. Au survol, les feuilles se déploient en éventail, le sceau se retourne
 * et la barre « Déposer » monte ; pendant un glisser-déposer la chemise passe en
 * laque marine et invite à relâcher le fichier.
 */
export default function FileTrayCard({ icon, title, hint, accept, index, tone = 'gold', disabled = false, onFile }: FileTrayCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const formats = accept.split(',').map((ext) => ext.trim().replace('.', '').toUpperCase());

  const openPicker = () => { if (!disabled) inputRef.current?.click(); };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={`Importer : ${title}`}
      className={`${styles.fileTrayCard} ${styles[tone]}`}
      data-dragging={isDragging || undefined}
      style={{ '--tray-i': index } as React.CSSProperties}
      onClick={openPicker}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(); }
      }}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && !disabled) onFile(file);
      }}
    >
      <span className={styles.sheetStack} aria-hidden="true">
        <span className={`${styles.sheet} ${styles.sheetBack}`} />
        <span className={`${styles.sheet} ${styles.sheetMid}`} />
        <span className={`${styles.sheet} ${styles.sheetFront}`}>
          <i /><i /><i />
        </span>
      </span>

      <span className={styles.folderTab} aria-hidden="true">
        <span className={styles.tabNumeral}>{ROMAN[index - 1] ?? index}</span>
      </span>

      <span className={styles.folderFront}>
        <span className={styles.frontSheen} aria-hidden="true" />
        <span className={styles.frontTop}>
          <span className={styles.traySeal}>
            <LuxeIcon name={icon} size={22} />
          </span>
          <span className={styles.formatStrip}>
            {formats.map((f) => <span key={f} className={styles.formatChip}>{f}</span>)}
          </span>
        </span>

        <span className={styles.trayTitle}>{title}</span>
        <span className={styles.trayHint}>{hint}</span>

        <span className={styles.dropBar}>
          <span className={styles.dropIdle}>Cliquer ou glisser un fichier</span>
          <span className={styles.dropActive}>
            <LuxeIcon name="upload" size={15} />
            {isDragging ? 'Relâchez pour importer' : 'Déposer le fichier'}
          </span>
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
