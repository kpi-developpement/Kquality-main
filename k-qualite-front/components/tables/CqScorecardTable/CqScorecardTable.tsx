import GaugeBar from '@/components/ui/GaugeBar/GaugeBar';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import { formatNumber, monogram } from '@/lib/format';
import { GLOBAL_PARTNER_LABEL, isNokScorecardIndicator, scorecardTone, type ScorecardRow } from '@/lib/cqScorecard';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './CqScorecardTable.module.css';

interface CqScorecardTableProps {
  domaine: 'RACC' | 'SAV';
  rows: ScorecardRow[];
  showPartner?: boolean;
}

const DOMAIN_META = {
  RACC: { code: 'RACC', title: 'Déploiement & raccordement', icon: 'pulse' as const },
  SAV: { code: 'SAV', title: 'Service après-vente', icon: 'wrench' as const },
};

/** Scorecard hiérarchique d'un domaine : groupes fusionnés, jauge de résultat, verrou "fichier 2". */
export default function CqScorecardTable({ domaine, rows, showPartner = false }: CqScorecardTableProps) {
  const meta = DOMAIN_META[domaine];

  return (
    <section className={`${styles.cqScorecardTable} ${domaine === 'SAV' ? styles.savTone : styles.raccTone}`}>
      <header className={styles.domainHeader}>
        <span className={styles.domainSeal}>
          <LuxeIcon name={meta.icon} size={20} />
        </span>
        <div>
          <p className={styles.domainCode}>{meta.code}</p>
          <h2 className={styles.domainTitle}>{meta.title}</h2>
        </div>
        <span className={styles.domainCount}>{rows.length} ligne{rows.length > 1 ? 's' : ''}</span>
      </header>

      {rows.length === 0 ? (
        <EmptyState compact icon="layers" title={`Aucune donnée ${meta.code}`} hint="Aucun indicateur importé pour cette période." />
      ) : (
        <div className={styles.tableScroller}>
          <table className={tableStyles.luxeTable}>
            <thead>
              <tr>
                <th>Catégorie</th>
                <th>Niveau</th>
                <th>Indicateur</th>
                <th>Zone</th>
                {showPartner && <th>Partenaire</th>}
                <th>Num</th>
                <th>Dénom</th>
                <th style={{ width: '24%' }}>Résultat</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const isGlobal = row.partenaireNom === GLOBAL_PARTNER_LABEL;
                return (
                  <tr key={`${domaine}-${row.id}-${index}`}>
                    {row.catSpan > 0 && <td rowSpan={row.catSpan} className={styles.groupCat}>{row.cat}</td>}
                    {row.nivSpan > 0 && <td rowSpan={row.nivSpan} className={styles.groupNiv}>{row.niv}</td>}
                    {row.indSpan > 0 && <td rowSpan={row.indSpan} className={styles.groupInd}>{row.ind}</td>}
                    <td><span className={styles.zoneTag}>{row.zone}</span></td>
                    {showPartner && (
                      <td>
                        <span className={tableStyles.partnerCell}>
                          <span className={`${tableStyles.partnerMonogram} ${isGlobal ? styles.globalMonogram : ''}`}>
                            {isGlobal ? <LuxeIcon name="layers" size={14} /> : monogram(row.partenaireNom)}
                          </span>
                          {row.partenaireNom}
                        </span>
                      </td>
                    )}
                    <td className={tableStyles.cellNumber}>{formatNumber(row.num)}</td>
                    <td className={tableStyles.cellNumber}>
                      {row.isLocked ? <LuxeIcon name="lock" size={15} className={styles.lockGlyph} /> : formatNumber(row.denum)}
                    </td>
                    <td>
                      {row.isLocked ? (
                        <span className={styles.lockedTag} title="Nécessite l'import du fichier 2">
                          <LuxeIcon name="lock" size={13} /> En attente du fichier 2
                        </span>
                      ) : (
                        <GaugeBar value={row.resultat} tone={scorecardTone(row.resultat, isNokScorecardIndicator(row))} />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
