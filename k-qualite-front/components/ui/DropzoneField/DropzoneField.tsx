'use client';

import { useEffect, useRef, useState } from 'react';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './DropzoneField.module.css';

interface DropzoneFieldProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  onInvalidFile?: () => void;
  label?: string;
}

/** Zone de dépôt d'image : glisser-déposer ou parcourir, aperçu, suppression. */
export default function DropzoneField({ file, onFileChange, onInvalidFile, label = 'Glissez-déposez une image ici' }: DropzoneFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Aperçu lié au fichier courant, URL libérée à chaque changement
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = (candidate: File | undefined) => {
    if (!candidate) return;
    if (candidate.type.startsWith('image/')) onFileChange(candidate);
    else onInvalidFile?.();
  };

  if (previewUrl) {
    return (
      <div className={styles.previewFrame}>
        {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) */}
        <img src={previewUrl} alt="Aperçu de la pièce jointe" className={styles.previewImage} />
        <div className={styles.previewBar}>
          <span className={styles.previewName}>{file?.name}</span>
          <button type="button" data-no-morph className={styles.removeButton} onClick={() => onFileChange(null)}>
            <LuxeIcon name="trash" size={14} /> Retirer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className={`${styles.dropzoneField} ${isDragging ? styles.isDragging : ''}`}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        accept(e.dataTransfer.files?.[0]);
      }}
    >
      <span className={styles.dropSeal}>
        <LuxeIcon name="upload" size={22} />
      </span>
      <p className={styles.dropTitle}>{label}</p>
      <p className={styles.dropHint}>ou cliquez pour parcourir · JPG, PNG</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg"
        className={styles.hiddenInput}
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
