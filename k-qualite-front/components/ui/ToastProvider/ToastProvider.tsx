'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './ToastProvider.module.css';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
}

interface ToastApi {
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE_ICON = { success: 'checkCircle', error: 'warning', info: 'sparkle' } as const;

/**
 * Notifications discrètes (remplace window.alert).
 * Seule la pile de toasts se re-rend : l'API exposée est stable.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, title: string, message?: string) => {
      const id = nextId.current++;
      setToasts((current) => [...current.slice(-3), { id, tone, title, message }]);
      window.setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4500);
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (title, message) => push('success', title, message),
      error: (title, message) => push('error', title, message),
      info: (title, message) => push('info', title, message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.toastStack} aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toastCard} ${styles[toast.tone]}`} role={toast.tone === 'error' ? 'alert' : 'status'}>
            <span className={styles.toastSeal}>
              <LuxeIcon name={TONE_ICON[toast.tone]} size={17} />
            </span>
            <div className={styles.toastText}>
              <p className={styles.toastTitle}>{toast.title}</p>
              {toast.message && <p className={styles.toastMessage}>{toast.message}</p>}
            </div>
            <button type="button" data-no-morph className={styles.toastClose} onClick={() => dismiss(toast.id)} aria-label="Fermer la notification">
              <LuxeIcon name="close" size={14} />
            </button>
            <span className={styles.toastTimer} aria-hidden="true" />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast doit être utilisé sous <ToastProvider>.');
  return api;
}
