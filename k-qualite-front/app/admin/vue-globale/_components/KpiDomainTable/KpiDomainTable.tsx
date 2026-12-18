import GaugeBar from '@/components/ui/GaugeBar/GaugeBar';
import { gaugeTone, isNokIndicator, type Domaine, type KpiTableRow } from '../../_lib/kpiProcessus';
import styles from './KpiDomainTable.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

interface KpiDomainTableProps {
  domaine: Domaine;
  title: string;
  icon: React.ReactNode;
  rows: KpiTableRow[];
}

const COLUMNS = [
  { label: 'Catégorie', width: '14%' },
  { label: 'Niveau', width: '12%' },
  { label: 'Indicateur', width: '18%' },
  { label: 'Zone', width: '9%' },
  { label: 'Num', width: '9%' },
  { label: 'Dénom', width: '9%' },
  { label: 'Résultat brut', width: '19%' },
  { label: 'Bonus', width: '10%' },
];

/** Tableau d'un domaine (RACC / SAV) avec cellules de groupe fusionnées. */
export default function KpiDomainTable({ domaine, title, icon, rows }: KpiDomainTableProps) {
  return (
    <section className={`${styles.kpiDomainTable} ${domaine === 'RACC' ? styles.raccTone : styles.savTone}`}>
      <header className={styles.domainHeader}>
        <span className={styles.domainSeal}>{icon}</span>
        <div>
          <p className={styles.domainCode}>{domaine}</p>
          <h2 className={styles.domainTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h2>
        </div>
        <span className={styles.domainCount}>{rows.length} indicateurs</span>
      </header>

      <div className={styles.tableScroller}>
        <table className={styles.ledgerTable}>
          <colgroup>
            {COLUMNS.map((c) => <col key={c.label} style={{ width: c.width }} />)}
          </colgroup>
          <thead>
            <tr>{COLUMNS.map((c) => <th key={c.label}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const nok = domaine === 'RACC' && isNokIndicator(row.ind);
              return (
                <tr key={`${domaine}-${row.id}-${index}`}>
                  {row.catSpan > 0 && <td rowSpan={row.catSpan} className={styles.groupCat}>{row.cat}</td>}
                  {row.nivSpan > 0 && <td rowSpan={row.nivSpan} className={styles.groupNiv}>{row.niv}</td>}
                  {row.indSpan > 0 && <td rowSpan={row.indSpan} className={styles.groupInd}>{row.ind}</td>}
                  <td><span className={styles.zoneTag}>{row.zone}</span></td>
                  <td className={styles.numCell}>{row.num.toLocaleString('fr-FR')}</td>
                  <td className={styles.numCell}>{row.denum.toLocaleString('fr-FR')}</td>
                  <td><GaugeBar value={row.resultat} tone={gaugeTone(row.resultat, nok)} /></td>
                  <td>
                    <span className={row.bonus > 0 ? styles.bonusPositive : styles.bonusNeutral}>
                      {row.bonus > 0 ? '+' : ''}{(Math.round(row.bonus * 100) / 100).toLocaleString('fr-FR')} %
                    </span>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className={styles.emptyCell}>
                  Aucune donnée {domaine} pour cette période. Choisissez un autre mois ou importez les fichiers du mois.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
