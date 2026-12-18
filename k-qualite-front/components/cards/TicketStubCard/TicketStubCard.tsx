import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import type { StatCardProps } from '@/components/cards/statCardProps';
import styles from './TicketStubCard.module.css';

/** Carte « billet » : encoches latérales, perforation, talon d'icône qui pivote au survol. */
export default function TicketStubCard({ label, value, icon, tone = 'gold', chip, footnote }: StatCardProps) {
  return (
    <article className={`${styles.ticketStubCard} ${styles[tone]}`}>
      <div className={styles.ticketBody}>
      <div className={styles.ticketMain}>
        <p className={styles.ticketLabel}>{label}</p>
        <p className={styles.ticketValue}><RollingNumber value={value} /></p>
        {footnote && <p className={styles.ticketNote}>{footnote}</p>}
      </div>
      <div className={styles.ticketStub}>
        <span className={styles.stubIcon}>{icon}</span>
        {chip && <span className={styles.stubChip}>{chip}</span>}
      </div>
      </div>
    </article>
  );
}
