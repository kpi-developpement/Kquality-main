import type { CqDataDTO, ErreurResponseDTO } from '@/types/api';
import { CQ_SHEETS } from '@/lib/cqSheets';
import { exportSheet } from '@/lib/excel';

export interface UnifiedPenalty {
  id: string;
  source: 'ERREUR' | 'CQ_DATA';
  type: string;
  reference: string;
  description: string;
  impact: number; // toujours positif
  statut: string; // NON_CONTESTE | EN_ATTENTE | ACCEPTE | REFUSE
}

/** Statut d'erreur → statut de contestation unifié. */
function erreurStatut(statut: string): string {
  if (statut === 'CONTESTE') return 'EN_ATTENTE';
  if (statut === 'ANNULE') return 'ACCEPTE';
  if (statut === 'CONFIRME' || statut === 'CLOTURE') return 'REFUSE';
  return 'NON_CONTESTE';
}

/** Fusionne erreurs et lignes CQ en un registre unique, trié par impact décroissant. */
export function buildUnifiedPenalties(erreurs: ErreurResponseDTO[], cqBySheet: CqDataDTO[][]): UnifiedPenalty[] {
  const fromErreurs: UnifiedPenalty[] = erreurs.map((e) => ({
    id: `err-${e.id}`,
    source: 'ERREUR',
    type: 'Erreur classique',
    reference: e.dossierReference,
    description: e.regleDescription,
    impact: Math.abs(e.impactEstime || 0),
    statut: erreurStatut(e.statut),
  }));

  const fromCq: UnifiedPenalty[] = cqBySheet.flatMap((rows, index) =>
    rows.map((c) => ({
      id: `cq-${c.id}`,
      source: 'CQ_DATA' as const,
      type: CQ_SHEETS[index].title,
      reference: c.reference || 'N/A',
      description: `Anomalie ${CQ_SHEETS[index].title.toLowerCase()}`,
      impact: Math.abs(c.mtSst || c.montant || 0),
      statut: c.statutContestation === 'EN_COURS' ? 'EN_ATTENTE' : c.statutContestation || 'NON_CONTESTE',
    }))
  );

  return [...fromErreurs, ...fromCq].filter((p) => p.impact > 0).sort((a, b) => b.impact - a.impact);
}

export function exportBilan(penalties: UnifiedPenalty[], total: number, month: number, year: number, partnerName: string) {
  const rows: Record<string, unknown>[] = penalties.map((item) => ({
    "Type d'anomalie": item.type,
    'Dossier / Référence': item.reference,
    'Motif / Règle enfreinte': item.description,
    'Impact financier (€)': -item.impact,
    'Statut actuel': item.statut.replace('_', ' '),
  }));
  rows.push({ "Type d'anomalie": 'TOTAL', 'Dossier / Référence': '', 'Motif / Règle enfreinte': '', 'Impact financier (€)': -total, 'Statut actuel': '' });
  return exportSheet(rows, `Bilan_${month}_${year}`, `Bilan_Penalites_${partnerName}_${month}_${year}.xlsx`);
}
