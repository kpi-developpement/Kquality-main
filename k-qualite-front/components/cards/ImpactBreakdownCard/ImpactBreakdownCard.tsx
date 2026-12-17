import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './ImpactBreakdownCard.module.css';

export interface ImpactBreakdownRow {
  label: string;
  value: string;
  share: number; // 0..1
}

interface ImpactBreakdownCardProps {
  eyebrow: string;
  total: string;
  caption?: string;
  icon?: LuxeIconName;
  rows: ImpactBreakdownRow[];
  action?: React.ReactNode;
}

/** Coffre onyx : total en or brossé, puis ventilation par source (barres scaleX). */
export default function ImpactBreakdownCard({ eyebrow, total, caption, icon = 'money', rows, action }: ImpactBreakdownCardProps) {
  return (
    <article className={styles.impactBreakdownCard}>
      <span className={styles.vaultRings} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <header className={styles.vaultHeader}>
        <span className={styles.vaultSeal}>
          <LuxeIcon name={icon} size={18} />
        </span>
        <span className={styles.vaultEyebrow}>{eyebrow}</span>
      </header>
      <p className={styles.vaultTotal}>{total}</p>
      {caption && <p className={styles.vaultCaption}>{caption}</p>}

      {rows.length > 0 && (
        <ul className={styles.vaultRows}>
          {rows.map((row, index) => (
            <li key={row.label} className={styles.vaultRow} style={{ animationDelay: `${0.2 + index * 0.08}s` }}>
              <div className={styles.vaultRowText}>
                <span className={styles.vaultRowLabel}>{row.label}</span>
                <span className={styles.vaultRowValue}>{row.value}</span>
              </div>
              <span className={styles.vaultRowTrack}>
                <span className={styles.vaultRowFill} style={{ transform: `scaleX(${Math.max(0, Math.min(1, row.share))})` }} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {action && <div className={styles.vaultAction}>{action}</div>}
    </article>
  );
}
