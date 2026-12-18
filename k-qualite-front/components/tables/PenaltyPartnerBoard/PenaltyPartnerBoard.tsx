import type { PartnerPenaltyTotal, SheetMeta } from '@/lib/penalties';
import { formatAmount } from '@/lib/penalties';
import { partnerMonogram } from '@/lib/contratQuality';
import styles from './PenaltyPartnerBoard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

interface PenaltyPartnerBoardProps {
  partners: PartnerPenaltyTotal[];
  sheets: SheetMeta[];
  selected: string | null;
  onSelect: (entreprise: string | null) => void;
}

const SEGMENT_TONES = ['var(--gold-500)', 'var(--lacquer-700)', 'var(--amber-500)', 'var(--emerald-500)', 'var(--ruby-500)', 'var(--ink-400)'];

/** Classement des entreprises par montant : barre segmentée par feuille, clic pour filtrer le registre. */
export default function PenaltyPartnerBoard({ partners, sheets, selected, onSelect }: PenaltyPartnerBoardProps) {
  const maxAmount = Math.max(1, ...partners.map((p) => p.amount));

  return (
    <section className={styles.penaltyPartnerBoard} aria-label="Pénalités par entreprise">
      <header className={styles.boardHeader}>
        <div>
          <p className={styles.boardEyebrow}>Classement des entreprises</p>
          <h2 className={styles.boardTitle}><LivingText text="Qui coûte le plus ce mois-ci" /></h2>
        </div>
        <ul className={styles.boardLegend}>
          {sheets.map((s, i) => (
            <li key={s.key}>
              <span className={styles.legendSwatch} style={{ background: SEGMENT_TONES[i % SEGMENT_TONES.length] }} />
              {s.label}
            </li>
          ))}
        </ul>
      </header>

      <ol className={styles.boardList}>
        {partners.map((p, index) => {
          const isSelected = selected === p.entreprise;
          return (
            <li key={p.entreprise} style={{ ['--row-index' as string]: index }}>
              <button
                type="button"
                data-no-morph
                className={`${styles.boardRow} ${isSelected ? styles.isSelected : ''} ${index < 3 && p.amount > 0 ? styles[`podium${index + 1}`] : ''}`}
                onClick={() => onSelect(isSelected ? null : p.entreprise)}
                aria-pressed={isSelected}
              >
                <span className={styles.rankSeal}>{index + 1}</span>
                <span className={styles.partnerMonogram}>{partnerMonogram(p.entreprise)}</span>
                <span className={styles.partnerText}>
                  <span className={styles.partnerName}>{p.entreprise}</span>
                  <span className={styles.partnerMeta}>
                    {p.penalized} pénalisée(s) sur {p.lines} intervention(s)
                  </span>
                </span>
                <span className={styles.segmentTrack} style={{ ['--scale' as string]: p.amount / maxAmount }}>
                  <span className={styles.segmentScale}>
                    {sheets.map((s, i) => {
                      const v = p.bySheet[s.key] ?? 0;
                      return v > 0 ? (
                        <span
                          key={s.key}
                          className={styles.segment}
                          data-tip={formatAmount(v)}
                          data-tip-title={s.label}
                          style={{ flexGrow: v, background: SEGMENT_TONES[i % SEGMENT_TONES.length] }}
                        />
                      ) : null;
                    })}
                  </span>
                </span>
                <span className={styles.amountFigure}>{formatAmount(p.amount)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
