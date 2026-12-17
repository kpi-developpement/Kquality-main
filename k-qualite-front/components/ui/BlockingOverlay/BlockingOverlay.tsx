'use client';

import { createPortal } from 'react-dom';
import styles from './BlockingOverlay.module.css';

interface BlockingOverlayProps {
  open: boolean;
  title: string;
  message?: string;
  progress?: { done: number; total: number };
}

/** Voile de traitement long : anneau d'or tournant et progression optionnelle. */
export default function BlockingOverlay({ open, title, message, progress }: BlockingOverlayProps) {
  if (!open || typeof document === 'undefined') return null;
  const ratio = progress && progress.total > 0 ? progress.done / progress.total : null;

  return createPortal(
    <div className={styles.blockingOverlay} role="alertdialog" aria-live="polite" aria-busy="true">
      <div className={styles.overlayCard}>
        <div className={styles.orbitLoader} aria-hidden="true">
          <span className={styles.orbitRing} />
          <span className={styles.orbitRingInner} />
          <span className={styles.orbitCore} />
        </div>
        <p className={styles.overlayTitle}>{title}</p>
        {message && <p className={styles.overlayMessage}>{message}</p>}
        {ratio !== null && progress && (
          <div className={styles.progressBlock}>
            <span className={styles.progressTrack}>
              <span className={styles.progressFill} style={{ transform: `scaleX(${ratio})` }} />
            </span>
            <span className={styles.progressCount}>{progress.done} / {progress.total}</span>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
