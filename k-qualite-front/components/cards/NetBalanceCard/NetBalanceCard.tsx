import { ArrowDown, ArrowUp } from 'lucide-react';
import type { CqBalance } from '@/types/contratQuality';
import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import { formatSignedPct, netTone } from '@/lib/contratQuality';
import styles from './NetBalanceCard.module.css';

interface NetBalanceCardProps {
  label: string;
  balance: CqBalance;
  variant?: 'ivory' | 'lacquer';
}

/**
 * Carte « balance » : deux plateaux (bonus / malus) dont la longueur suit les points,
 * et le net gravé au centre. Variante laque pour le total.
 */
export default function NetBalanceCard({ label, balance, variant = 'ivory' }: NetBalanceCardProps) {
  const scale = Math.max(Math.abs(balance.bonusPct), Math.abs(balance.malusPct), 0.01);
  return (
    <article className={`${styles.netBalanceCard} ${styles[variant]} ${styles[netTone(balance.netPct)]}`}>
      <header className={styles.balanceHeader}>
        <p className={styles.balanceLabel}>{label}</p>
        <span className={styles.balanceMeasured}>{balance.measuredCount} mesurés</span>
      </header>
      <p className={styles.balanceNet}><RollingNumber value={formatSignedPct(balance.netPct)} /></p>
      <div className={styles.balanceBeams}>
        <div className={styles.beamRow}>
          <span className={styles.beamLabel}><ArrowUp size={12} strokeWidth={2.6} aria-hidden="true" /> {balance.bonusCount}</span>
          <span className={styles.beamTrack}>
            <span className={`${styles.beamFill} ${styles.beamBonus}`} style={{ ['--ratio' as string]: Math.abs(balance.bonusPct) / scale }} />
          </span>
          <span className={styles.beamValue}>{formatSignedPct(balance.bonusPct)}</span>
        </div>
        <div className={styles.beamRow}>
          <span className={styles.beamLabel}><ArrowDown size={12} strokeWidth={2.6} aria-hidden="true" /> {balance.malusCount}</span>
          <span className={styles.beamTrack}>
            <span className={`${styles.beamFill} ${styles.beamMalus}`} style={{ ['--ratio' as string]: Math.abs(balance.malusPct) / scale }} />
          </span>
          <span className={styles.beamValue}>{formatSignedPct(balance.malusPct)}</span>
        </div>
      </div>
    </article>
  );
}
