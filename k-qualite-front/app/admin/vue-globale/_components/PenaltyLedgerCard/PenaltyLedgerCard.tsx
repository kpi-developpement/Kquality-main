import styles from './PenaltyLedgerCard.module.css';

interface PenaltyLedgerCardProps {
  detectees: number;
  contestees: number;
  validees: number;
  vision: 'ADMIN' | 'PARTENAIRE';
}

const formatPenalty = (val: number) => (val === 0 ? '0 €' : `−${Math.abs(val).toLocaleString('fr-FR')} €`);

/** Registre des pénalités : 3 étapes numérotées en chiffres romains, sur fond onyx. */
export default function PenaltyLedgerCard({ detectees, contestees, validees, vision }: PenaltyLedgerCardProps) {
  const steps = [
    { numeral: 'I', label: 'Détectées', amount: detectees, tone: styles.stepRuby },
    { numeral: 'II', label: 'En contestation', amount: contestees, tone: styles.stepAmber },
    { numeral: 'III', label: 'Validées', amount: validees, tone: styles.stepEmerald },
  ];
  const base = Math.max(detectees, 1);

  return (
    <article className={styles.penaltyLedgerCard}>
      <header className={styles.ledgerHeader}>
        <p className={styles.ledgerEyebrow}>Registre</p>
        <h3 className={styles.ledgerTitle}>Pénalités {vision === 'ADMIN' ? '· Montant' : '· MT SST'}</h3>
      </header>

      <ol className={styles.ledgerSteps}>
        {steps.map((step) => (
          <li key={step.numeral} className={`${styles.ledgerStep} ${step.tone}`}>
            <span className={styles.stepNumeral}>{step.numeral}</span>
            <div className={styles.stepBody}>
              <div className={styles.stepLine}>
                <span className={styles.stepLabel}>{step.label}</span>
                <span className={styles.stepAmount}>{formatPenalty(step.amount)}</span>
              </div>
              <span className={styles.stepTrack}>
                <span className={styles.stepFill} style={{ transform: `scaleX(${Math.min(step.amount / base, 1)})` }} />
              </span>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
