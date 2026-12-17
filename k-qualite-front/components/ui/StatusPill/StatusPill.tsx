import { statusInfo, type StatusTone } from '@/lib/statusTone';
import styles from './StatusPill.module.css';

interface StatusPillProps {
  status?: string | null;
  label?: string;
  tone?: StatusTone;
}

/** Pastille de statut : point lumineux + libellé. Au survol, la pilule devient étiquette carrée. */
export default function StatusPill({ status, label, tone }: StatusPillProps) {
  const info = statusInfo(status);
  return (
    <span className={`${styles.statusPill} ${styles[tone ?? info.tone]}`} data-no-morph>
      <span className={styles.statusDot} aria-hidden="true" />
      {label ?? info.label}
    </span>
  );
}
