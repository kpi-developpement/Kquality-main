'use client';

import { useEffect, useState } from 'react';
import type { PenaltyLine } from '@/types/penalites';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import { amountTier, formatAmount, sheetMeta } from '@/lib/penalties';
import styles from './PenaltyRegisterTable.module.css';

interface PenaltyRegisterTableProps {
  lines: PenaltyLine[];
  maxAmount: number;
  showPartner: boolean;
  resetKey: string;
}

const PAGE_SIZE = 20;

/** Registre des pénalités : une ligne par intervention, montant gradué par palier avec jauge. */
export default function PenaltyRegisterTable({ lines, maxAmount, showPartner, resetKey }: PenaltyRegisterTableProps) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [resetKey]);

  const totalPages = Math.max(1, Math.ceil(lines.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = lines.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className={styles.penaltyRegister}>
      <div className={styles.registerScroll}>
        <table className={styles.registerTable}>
          <thead>
            <tr>
              <th scope="col" className={styles.indexCol}>N°</th>
              <th scope="col">Intervention</th>
              <th scope="col">Feuille</th>
              <th scope="col">KYN</th>
              {showPartner && <th scope="col">Entreprise</th>}
              <th scope="col" className={styles.amountCol}>Montant</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((line, index) => {
              const meta = sheetMeta(line.feuille);
              const tier = amountTier(line.montant);
              const ratio = maxAmount > 0 ? line.montant / maxAmount : 0;
              return (
                <tr
                  key={`${line.feuille}-${line.idIntervention}-${index}`}
                  className={`${styles.registerRow} ${styles[`tier_${tier}`]}`}
                  style={{ ['--row-index' as string]: index }}
                >
                  <td className={styles.indexCol}>
                    <span className={styles.rowIndex}>{(current - 1) * PAGE_SIZE + index + 1}</span>
                  </td>
                  <td>
                    <span className={styles.interventionRef}>
                      <span className={styles.refPrefix}>{line.idIntervention?.split('-')[0] ?? ''}</span>
                      <span className={styles.refBody}>{line.idIntervention?.split('-').slice(1).join('-') || line.idIntervention || '—'}</span>
                    </span>
                  </td>
                  <td>
                    <span className={styles.sheetTag}>
                      <LuxeIcon name={meta.icon} size={14} />
                      {meta.label}
                    </span>
                  </td>
                  <td>{line.kyn ? <span className={styles.kynCode}>{line.kyn}</span> : <span className={styles.muted}>Non renseigné</span>}</td>
                  {showPartner && <td className={styles.partnerCol}>{line.entreprise}</td>}
                  <td className={styles.amountCol}>
                    <div className={styles.amountCell}>
                      <span className={styles.amountTrack}>
                        <span className={styles.amountFill} style={{ ['--ratio' as string]: ratio }} />
                      </span>
                      <span className={styles.amountFigure}>{tier === 'none' ? '0 €' : formatAmount(line.montant)}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={styles.registerFooter}>
        <PaginationBar page={current} pageSize={PAGE_SIZE} totalItems={lines.length} onPageChange={setPage} />
      </div>
    </div>
  );
}
