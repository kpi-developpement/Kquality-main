'use client';

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './LuxeDialog.module.css';

interface LuxeDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  description?: React.ReactNode;
  icon?: LuxeIconName;
  tone?: 'gold' | 'ruby' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
  footer?: React.ReactNode;
  children?: React.ReactNode;
  dismissible?: boolean;
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Fenêtre modale : rendue dans <body> (hors des conteneurs transformés),
 * focus piégé, Échap pour fermer, focus restauré à la fermeture.
 */
export default function LuxeDialog({
  open,
  onClose,
  title,
  eyebrow,
  description,
  icon,
  tone = 'gold',
  size = 'md',
  footer,
  children,
  dismissible = true,
}: LuxeDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const firstField = panel?.querySelector<HTMLElement>('input, textarea, select') ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    firstField?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, dismissible]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className={styles.dialogLayer}>
      <div className={styles.dialogScrim} onClick={dismissible ? onClose : undefined} aria-hidden="true" />
      <div
        ref={panelRef}
        className={`${styles.dialogPanel} ${styles[size]} ${styles[tone]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <span className={styles.panelFiligree} aria-hidden="true" />
        <header className={styles.dialogHeader}>
          {icon && (
            <span className={styles.dialogSeal}>
              <LuxeIcon name={icon} size={20} />
            </span>
          )}
          <div className={styles.dialogHeading}>
            {eyebrow && <p className={styles.dialogEyebrow}>{eyebrow}</p>}
            <h2 id={titleId} className={styles.dialogTitle}>{title}</h2>
            {description && <div className={styles.dialogDescription}>{description}</div>}
          </div>
          {dismissible && (
            <button type="button" data-no-morph className={styles.closeButton} onClick={onClose} aria-label="Fermer">
              <LuxeIcon name="close" size={16} />
            </button>
          )}
        </header>
        {children && <div className={styles.dialogBody}>{children}</div>}
        {footer && <footer className={styles.dialogFooter}>{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}
