import LivingText from '@/components/animations/LivingText/LivingText';
import { gaugeTone, isNokIndicator, type Domaine, type KpiTableRow } from '../../_lib/kpiProcessus';
import styles from './KpiChapterLedger.module.css';

interface KpiChapterLedgerProps {
  domaine: Domaine;
  title: string;
  icon: React.ReactNode;
  rows: KpiTableRow[];
}

const CHAPTER_NAMES: Record<string, string> = {
  PERF: 'Performance',
  QUALITE: 'Qualité',
  CONFORMITE: 'Conformité',
  DELAIS: 'Délais',
  AUTRES: 'Autres indicateurs',
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const round2 = (v: number) => Math.round(v * 100) / 100;
const pct = (v: number) => `${round2(v).toLocaleString('fr-FR')} %`;
const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(round2(v)).toLocaleString('fr-FR')} %`;
const nice = (s: string) => s.replace(/_/g, ' ');

/**
 * Registre des indicateurs d'un domaine (RACC / SAV), découpé en chapitres par
 * catégorie : chaque chapitre a son médaillon romain et son bonus cumulé, chaque
 * ligne réunit indicateur et niveau, zone en médaille, ratio num / dénom, jauge
 * de résultat et pastille de bonus. Composant serveur, effets en CSS.
 */
export default function KpiChapterLedger({ domaine, title, icon, rows }: KpiChapterLedgerProps) {
  const chapters = [...new Set(rows.map((r) => r.cat))].map((cat) => ({ cat, rows: rows.filter((r) => r.cat === cat) }));
  const totalBonus = rows.reduce((s, r) => s + r.bonus, 0);
  const inBonus = rows.filter((r) => r.bonus > 0).length;
  const inMalus = rows.filter((r) => r.bonus < 0).length;

  return (
    <section className={`${styles.kpiChapterLedger} ${domaine === 'RACC' ? styles.raccTone : styles.savTone}`}>
      <span className={styles.ledgerSheen} aria-hidden="true" />
      <header className={styles.ledgerHead}>
        <span className={styles.domainSeal}>{icon}</span>
        <div className={styles.headCopy}>
          <p className={styles.domainCode}>{domaine} · Registre des indicateurs</p>
          <h2 className={styles.domainTitle}><LivingText text={title} /></h2>
        </div>
        <dl className={styles.headStats}>
          <div className={styles.headStat}>
            <dt>Indicateurs</dt>
            <dd>{rows.length}</dd>
          </div>
          <div className={styles.headStat}>
            <dt>En bonus</dt>
            <dd className={styles.statUp}>{inBonus}</dd>
          </div>
          <div className={styles.headStat}>
            <dt>En malus</dt>
            <dd className={inMalus ? styles.statDown : undefined}>{inMalus}</dd>
          </div>
          <div className={`${styles.headStat} ${styles.headStatGold}`}>
            <dt>Bonus cumulé</dt>
            <dd>{signed(totalBonus)}</dd>
          </div>
        </dl>
      </header>

      {rows.length === 0 ? (
        <p className={styles.emptyNote}>
          Aucune donnée {domaine} pour cette période. Choisissez un autre mois ou importez les fichiers du mois.
        </p>
      ) : (
        <table className={styles.chapterTable}>
          <colgroup>
            <col className={styles.colInd} />
            <col className={styles.colZone} />
            <col className={styles.colRatio} />
            <col className={styles.colResult} />
            <col className={styles.colBonus} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Indicateur</th>
              <th scope="col">Zone</th>
              <th scope="col">Num / Dénom</th>
              <th scope="col">Résultat brut</th>
              <th scope="col" className={styles.alignEnd}>Bonus</th>
            </tr>
          </thead>
          {chapters.map((chapter, ci) => {
            const chapterBonus = chapter.rows.reduce((s, r) => s + r.bonus, 0);
            return (
              <tbody key={chapter.cat} className={styles.chapterBody}>
                <tr className={styles.chapterRow}>
                  <th colSpan={5} scope="rowgroup">
                    <div className={styles.chapterBar}>
                      <span className={styles.chapterNumeral}>{ROMAN[ci] ?? ci + 1}</span>
                      <span className={styles.chapterName}>{CHAPTER_NAMES[chapter.cat] ?? nice(chapter.cat)}</span>
                      <span className={styles.chapterRule} aria-hidden="true" />
                      <span className={styles.chapterCount}>{chapter.rows.length} ligne{chapter.rows.length > 1 ? 's' : ''}</span>
                      <span className={`${styles.chapterBonus} ${chapterBonus > 0 ? styles.pillUp : chapterBonus < 0 ? styles.pillDown : styles.pillFlat}`}>
                        {signed(chapterBonus)}
                      </span>
                    </div>
                  </th>
                </tr>
                {chapter.rows.map((row, ri) => {
                  const nok = isNokIndicator(row.ind);
                  const tone = gaugeTone(row.resultat, nok);
                  const ratio = Math.max(0, Math.min(100, row.resultat)) / 100;
                  const isGlobalZone = row.zone === 'GLOBAL';
                  return (
                    <tr
                      key={`${row.id}-${ri}`}
                      className={styles.indicatorRow}
                      style={{ '--row-i': ri } as React.CSSProperties}
                      data-tip={`${row.num.toLocaleString('fr-FR')} / ${row.denum.toLocaleString('fr-FR')} · ${pct(row.resultat)}${nok ? ' · plus bas = mieux' : ''}`}
                      data-tip-title={`${nice(row.ind)}${row.niv !== 'GLOBAL' ? ` · ${row.niv}` : ''}`}
                    >
                      <td>
                        <span className={styles.indName}>{nice(row.ind)}</span>
                        {row.niv !== 'GLOBAL' && row.niv !== row.ind && <span className={styles.indLevel}>{row.niv}</span>}
                        {nok && <span className={styles.indInverse}>Inversé</span>}
                      </td>
                      <td>
                        {isGlobalZone
                          ? <span className={styles.zoneGlobal}>Global</span>
                          : <span className={styles.zoneMedal}>{row.zone}</span>}
                      </td>
                      <td className={styles.ratioCell}>
                        <strong>{row.num.toLocaleString('fr-FR')}</strong>
                        <span className={styles.ratioSlash}>/</span>
                        <span>{row.denum.toLocaleString('fr-FR')}</span>
                      </td>
                      <td>
                        <div className={`${styles.resultGauge} ${styles[tone]}`}>
                          <span className={styles.gaugeRail}>
                            <span className={styles.gaugeFill} style={{ transform: `scaleX(${ratio})` }} />
                          </span>
                          <span className={styles.gaugeValue}>{pct(row.resultat)}</span>
                        </div>
                      </td>
                      <td className={styles.alignEnd}>
                        <span className={`${styles.bonusPill} ${row.bonus > 0 ? styles.pillUp : row.bonus < 0 ? styles.pillDown : styles.pillFlat}`}>
                          {signed(row.bonus)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      )}
    </section>
  );
}
