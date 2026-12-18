'use client';

import { useMemo, useState } from 'react';
import type { CqTechnicianScore } from '@/types/contratQuality';
import SearchField from '@/components/ui/SearchField/SearchField';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import { formatCount, formatSignedPct, netTone, partnerMonogram } from '@/lib/contratQuality';
import styles from './TechnicianRosterTable.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

const PAGE_SIZE = 15;

/** Registre des techniciens d'un partenaire : volumes et bonus RACC / SAV / total, recherche et pagination. */
export default function TechnicianRosterTable({ technicians, partnerName }: { technicians: CqTechnicianScore[]; partnerName: string }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return technicians;
    return technicians.filter((t) => `${t.kyn} ${t.nom}`.toLowerCase().includes(q));
  }, [technicians, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const active = technicians.filter((t) => t.hasActivity).length;

  return (
    <section className={styles.technicianRoster} aria-label={`Techniciens — ${partnerName}`}>
      <header className={styles.rosterHeader}>
        <div>
          <p className={styles.rosterEyebrow}>Registre des techniciens</p>
          <h2 className={styles.rosterTitle}>{typeof partnerName === 'string' ? <LivingText text={partnerName} /> : partnerName}</h2>
          <p className={styles.rosterCaption}>
            {formatCount(technicians.length)} techniciens · {formatCount(active)} actifs sur la période
          </p>
        </div>
        <SearchField
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(1);
          }}
          label="Rechercher un technicien"
          placeholder="KYN ou nom"
          width="280px"
        />
      </header>

      {filtered.length === 0 ? (
        <EmptyState compact icon="users" title="Aucun technicien" hint={query ? 'Aucun résultat pour cette recherche.' : 'Aucune activité technicien sur cette période.'} />
      ) : (
        <>
          <div className={styles.rosterScroll}>
            <table className={styles.rosterTable}>
              <thead>
                <tr>
                  <th scope="col">Technicien</th>
                  <th scope="col">État</th>
                  <th scope="col" className={styles.numeric}>RDV</th>
                  <th scope="col" className={styles.numeric}>SAV</th>
                  <th scope="col" className={styles.numeric}>Bonus RACC</th>
                  <th scope="col" className={styles.numeric}>Bonus SAV</th>
                  <th scope="col" className={styles.numeric}>Bonus total</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t, index) => (
                  <tr key={t.kyn} className={`${styles.rosterRow} ${t.hasActivity ? '' : styles.idleRow}`} style={{ ['--row-index' as string]: index }}>
                    <td>
                      <div className={styles.techCell}>
                        <span className={styles.techBadge}>{partnerMonogram(t.nom || t.kyn)}</span>
                        <span className={styles.techText}>
                          <span className={styles.techName}>{t.nom || '—'}</span>
                          <span className={styles.techKyn}>{t.kyn}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.stateTag} ${t.hasActivity ? styles.stateActive : styles.stateIdle}`}>
                        {t.etat || (t.hasActivity ? 'Actif' : 'Sans activité')}
                      </span>
                    </td>
                    <td className={styles.numeric}>{formatCount(t.rdvVolume)}</td>
                    <td className={styles.numeric}>{formatCount(t.savVolume)}</td>
                    <td className={`${styles.numeric} ${styles[netTone(t.bonusRaccPct)]}`}>{formatSignedPct(t.bonusRaccPct)}</td>
                    <td className={`${styles.numeric} ${styles[netTone(t.bonusSavPct)]}`}>{formatSignedPct(t.bonusSavPct)}</td>
                    <td className={styles.numeric}>
                      <span className={`${styles.totalFigure} ${styles[netTone(t.bonusTotalPct)]}`}>{formatSignedPct(t.bonusTotalPct)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.rosterFooter}>
            <PaginationBar page={current} pageSize={PAGE_SIZE} totalItems={filtered.length} onPageChange={setPage} />
          </div>
        </>
      )}
    </section>
  );
}
