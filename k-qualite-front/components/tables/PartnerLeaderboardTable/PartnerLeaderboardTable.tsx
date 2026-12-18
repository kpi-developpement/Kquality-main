import { ArrowDown, ArrowUp } from 'lucide-react';
import type { CqPartnerScorecard } from '@/types/contratQuality';
import DivergingNetBar from '@/components/ui/DivergingNetBar/DivergingNetBar';
import { formatCount, formatSignedPct, netTone, partnerMonogram } from '@/lib/contratQuality';
import styles from './PartnerLeaderboardTable.module.css';

interface PartnerLeaderboardTableProps {
  partners: CqPartnerScorecard[];
  selected: string | null;
  onSelect: (partenaire: string) => void;
}

const PODIUM = ['podiumGold', 'podiumSilver', 'podiumBronze'];

/** Classement des partenaires : podium, volumes, balances RACC / SAV divergentes et net total. */
export default function PartnerLeaderboardTable({ partners, selected, onSelect }: PartnerLeaderboardTableProps) {
  const scale = Math.max(
    0.5,
    ...partners.flatMap((p) => [Math.abs(p.racc.netPct), Math.abs(p.sav.netPct)]),
  );

  return (
    <section className={styles.partnerLeaderboard} aria-label="Classement des partenaires">
      <div className={styles.leaderboardScroll}>
        <table className={styles.leaderboardTable}>
          <thead>
            <tr>
              <th scope="col" className={styles.center}>Rang</th>
              <th scope="col">Partenaire</th>
              <th scope="col" className={styles.numeric}>RDV</th>
              <th scope="col" className={styles.numeric}>SAV</th>
              <th scope="col">Net RACC</th>
              <th scope="col">Net SAV</th>
              <th scope="col" className={styles.center}>Bonus · Malus</th>
              <th scope="col" className={styles.numeric}>Net total</th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner, index) => {
              const unknown = partner.kind === 'INCONNU';
              const podium = !unknown && partner.rank && partner.rank <= 3 ? styles[PODIUM[partner.rank - 1]] : '';
              const isSelected = selected === partner.partenaire;
              return (
                <tr
                  key={partner.partenaire}
                  className={`${styles.leaderRow} ${podium} ${unknown ? styles.unknownRow : ''} ${isSelected ? styles.isSelected : ''}`}
                  style={{ ['--row-index' as string]: index }}
                  tabIndex={0}
                  aria-selected={isSelected}
                  onClick={() => onSelect(partner.partenaire)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(partner.partenaire);
                    }
                  }}
                >
                  <td className={styles.center}>
                    <span className={styles.rankSeal}>{unknown ? '?' : partner.rank ?? '—'}</span>
                  </td>
                  <td>
                    <div className={styles.partnerCell}>
                      <span className={styles.partnerMonogram}>{partnerMonogram(partner.partenaire)}</span>
                      <span className={styles.partnerText}>
                        <span className={styles.partnerName}>{unknown ? 'Non attribué' : partner.partenaire}</span>
                        <span className={styles.partnerHint}>{unknown ? 'Interventions sans partenaire identifié' : 'Ouvrir la fiche détaillée →'}</span>
                      </span>
                    </div>
                  </td>
                  <td className={styles.numeric}><span className={styles.volume}>{formatCount(partner.rdvVolume)}</span></td>
                  <td className={styles.numeric}><span className={styles.volume}>{formatCount(partner.savVolume)}</span></td>
                  <td><DivergingNetBar value={partner.racc.netPct} scale={scale} /></td>
                  <td><DivergingNetBar value={partner.sav.netPct} scale={scale} /></td>
                  <td className={styles.center}>
                    <span className={styles.tally}>
                      <span className={styles.tallyBonus}><ArrowUp size={12} strokeWidth={2.6} aria-hidden="true" /> {partner.total.bonusCount}</span>
                      <span className={styles.tallyMalus}><ArrowDown size={12} strokeWidth={2.6} aria-hidden="true" /> {partner.total.malusCount}</span>
                    </span>
                  </td>
                  <td className={styles.numeric}>
                    <span className={`${styles.netFigure} ${styles[netTone(partner.total.netPct)]}`}>{formatSignedPct(partner.total.netPct)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
