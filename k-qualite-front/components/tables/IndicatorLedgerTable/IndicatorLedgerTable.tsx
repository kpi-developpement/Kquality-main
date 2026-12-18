import { ArrowDown, ArrowUp, Diamond } from 'lucide-react';
import type { CqBalance, CqIndicatorScore } from '@/types/contratQuality';
import ChapterFoldToggle from '@/components/animations/ChapterFoldToggle/ChapterFoldToggle';
import ObjectiveTrack from '@/components/ui/ObjectiveTrack/ObjectiveTrack';
import BonusImpactPill from '@/components/ui/BonusImpactPill/BonusImpactPill';
import { formatCount, formatIndicatorValue, formatSignedPct, groupIndicators, netTone } from '@/lib/contratQuality';
import styles from './IndicatorLedgerTable.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

const ROW_TONE: Record<CqIndicatorScore['status'], string> = {
  BONUS: 'toneBonusRow',
  MALUS: 'toneMalusRow',
  NEUTRE: 'toneNeutralRow',
  NO_DATA: 'toneIdleRow',
};

interface IndicatorLedgerTableProps {
  indicators: CqIndicatorScore[];
  total: CqBalance;
  entityName: string;
  caption?: string;
}

/**
 * Grand livre des indicateurs : un chapitre par famille (Rang 1, Rang 2, Qualité, SAV),
 * chaque ligne montre volume, résultat, rail d'objectif, part de marché et impact bonus / malus.
 */
/** Contenu de cellule repliable : grid-template-rows 1fr → 0fr quand le chapitre est replié. */
function CellFold({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.cellFold}>
      <div className={styles.cellFoldInner}>
        <div className={styles.cellPad}>{children}</div>
      </div>
    </div>
  );
}

export default function IndicatorLedgerTable({ indicators, total, entityName, caption }: IndicatorLedgerTableProps) {
  const chapters = groupIndicators(indicators);

  return (
    <section className={styles.indicatorLedger} aria-label={`Indicateurs ContratQuality — ${entityName}`}>
      <header className={styles.ledgerHeader}>
        <div>
          <p className={styles.ledgerEyebrow}>Grand livre · {chapters.reduce((s, c) => s + c.indicators.length, 0)} indicateurs</p>
          <h2 className={styles.ledgerTitle}>{typeof entityName === 'string' ? <LivingText text={entityName} /> : entityName}</h2>
          {caption && <p className={styles.ledgerCaption}>{caption}</p>}
        </div>
        <dl className={styles.ledgerLegend}>
          <div><dt className={styles.legendBonus}><ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" /></dt><dd>Bonus</dd></div>
          <div><dt className={styles.legendMalus}><ArrowDown size={12} strokeWidth={2.4} aria-hidden="true" /></dt><dd>Malus</dd></div>
          <div><dt className={styles.legendNeutral}><Diamond size={11} strokeWidth={2.4} aria-hidden="true" /></dt><dd>Neutre</dd></div>
        </dl>
      </header>

      <div className={styles.ledgerScroll}>
        <table className={styles.ledgerTable}>
          <thead>
            <tr>
              <th scope="col">Indicateur</th>
              <th scope="col" className={styles.center}>Zone</th>
              <th scope="col" className={styles.numeric}>Num. / Dén.</th>
              <th scope="col" className={styles.numeric}>Résultat</th>
              <th scope="col">Objectif · malus → bonus max</th>
              <th scope="col" className={styles.numeric}>PDM</th>
              <th scope="col" className={styles.numeric}>Impact</th>
            </tr>
          </thead>

          {chapters.map((chapter, chapterIndex) => (
            <tbody key={chapter.group} className={styles.chapterBody} style={{ ['--chapter-index' as string]: chapterIndex }}>
              <tr className={styles.chapterRow}>
                <th colSpan={7} scope="rowgroup">
                  <div className={styles.chapterLine}>
                    <span className={styles.chapterSeal}>{chapter.numeral}</span>
                    <span className={styles.chapterText}>
                      <span className={styles.chapterTitle}>{chapter.title}</span>
                      <span className={styles.chapterCaption}>{chapter.caption}</span>
                    </span>
                    <span className={styles.chapterTotals}>
                      <span className={styles.totalBonus}>{formatSignedPct(chapter.bonusPct)}</span>
                      <span className={styles.totalMalus}>{formatSignedPct(chapter.malusPct)}</span>
                      <span className={`${styles.totalNet} ${styles[netTone(chapter.netPct)]}`}>Net {formatSignedPct(chapter.netPct)}</span>
                    </span>
                    <ChapterFoldToggle label={chapter.title} />
                  </div>
                </th>
              </tr>

              {chapter.indicators.map((indicator, rowIndex) => (
                <tr
                  key={indicator.id}
                  className={`${styles.indicatorRow} ${styles[ROW_TONE[indicator.status]]}`}
                  style={{ ['--row-index' as string]: rowIndex }}
                >
                  <td>
                    <CellFold>
                      <div
                        className={styles.indicatorName}
                        data-tip={`ƒ ${indicator.formula}\nRésultat : ${formatIndicatorValue(indicator)}`}
                        data-tip-title={indicator.shortLabel}
                      >
                        <span className={styles.indicatorShort}>{indicator.shortLabel}</span>
                        <span className={styles.indicatorLabel}>{indicator.label}</span>
                      </div>
                    </CellFold>
                  </td>
                  <td className={styles.center}>
                    <CellFold>
                      {indicator.zone ? <span className={styles.zoneGem}>{indicator.zone}</span> : <span className={styles.muted}>—</span>}
                    </CellFold>
                  </td>
                  <td className={styles.numeric}>
                    <CellFold>
                      <span className={styles.volumePair}>
                        <span>{formatCount(indicator.num)}</span>
                        <span className={styles.volumeSlash}>/</span>
                        <span className={styles.volumeDen}>{formatCount(indicator.denum)}</span>
                      </span>
                    </CellFold>
                  </td>
                  <td className={styles.numeric}>
                    <CellFold>
                      <span className={styles.resultFigure}>{formatIndicatorValue(indicator)}</span>
                    </CellFold>
                  </td>
                  <td>
                    <CellFold>
                      <ObjectiveTrack indicator={indicator} />
                    </CellFold>
                  </td>
                  <td className={styles.numeric}>
                    <CellFold>
                      {indicator.pdm > 0 ? (
                        <span className={styles.pdmValue}>{(indicator.pdm * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %</span>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </CellFold>
                  </td>
                  <td className={styles.numeric}>
                    <CellFold>
                      <BonusImpactPill status={indicator.status} pct={indicator.bonusPct} />
                    </CellFold>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}

          <tfoot>
            <tr className={styles.footerRow}>
              <th scope="row" colSpan={4}>
                <span className={styles.footerLabel}>Bilan de la période</span>
                <span className={styles.footerCounts}>
                  {total.measuredCount} mesurés · {total.bonusCount} en bonus · {total.malusCount} en malus
                </span>
              </th>
              <td colSpan={3}>
                <div className={styles.footerTotals}>
                  <span className={styles.totalBonus}>Bonus {formatSignedPct(total.bonusPct)}</span>
                  <span className={styles.totalMalus}>Malus {formatSignedPct(total.malusPct)}</span>
                  <span className={`${styles.footerNet} ${styles[netTone(total.netPct)]}`}>{formatSignedPct(total.netPct)}</span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
