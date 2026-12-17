import type { ContestationResponseDTO } from '@/types/api';
import { exportSheet, readFirstSheet, todayStamp } from '@/lib/excel';

export interface ArbitrageDecision {
  id: number;
  type: string;
  accepter: boolean;
  commentaire: string;
}

const COL_ID = 'ID Contestation';
const COL_TYPE = 'Type';
const COL_DECISION = 'Décision (ACCEPTER/REFUSER)';
const COL_COMMENT = 'Commentaire Admin';

/** Exporte la liste filtrée avec deux colonnes vides à remplir par l'arbitre. */
export function exportArbitrage(contestations: ContestationResponseDTO[]) {
  const rows = contestations.map((c) => ({
    [COL_ID]: c.id,
    [COL_TYPE]: c.type,
    Partenaire: c.partenaireNom,
    'Dossier (EPS)': c.dossierReference,
    'Motif Partenaire': c.motif,
    'Argumentaire Partenaire': c.commentaire,
    'Impact (€)': c.impactEstime,
    'Statut Actuel': c.statut,
    [COL_DECISION]: '',
    [COL_COMMENT]: '',
  }));
  return exportSheet(rows, 'Arbitrage', `Export_Arbitrage_${todayStamp()}.xlsx`);
}

/** Lit un fichier d'arbitrage rempli et retourne les décisions valides. */
export async function readArbitrageDecisions(file: File): Promise<ArbitrageDecision[]> {
  const rows = await readFirstSheet<Record<string, unknown>>(file);
  return rows.flatMap((row) => {
    const id = Number(row[COL_ID]);
    const type = row[COL_TYPE];
    const decision = String(row[COL_DECISION] ?? '').trim().toUpperCase();
    if (!id || !type || (decision !== 'ACCEPTER' && decision !== 'REFUSER')) return [];
    return [{ id, type: String(type), accepter: decision === 'ACCEPTER', commentaire: String(row[COL_COMMENT] ?? '') }];
  });
}
