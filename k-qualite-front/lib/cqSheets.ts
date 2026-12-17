import type { LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import type { CardTone } from '@/components/cards/cardTones';

/** Feuilles CQ (fichier multi-feuilles) : identifiant backend, libellés et colonnes propres. */
export type CqSheetId = 'Audits tech' | 'Check-voisinage' | 'Expertises SAV' | 'Taux de coupures';

export interface CqSheetConfig {
  id: CqSheetId;
  title: string;
  icon: LuxeIconName;
  tone: CardTone;
  referenceLabel: string;
  metricLabel?: string;
  showDepartement: boolean;
}

export const CQ_SHEETS: CqSheetConfig[] = [
  { id: 'Audits tech', title: 'Audits techniques', icon: 'columns', tone: 'gold', referenceLabel: 'ID RDV', showDepartement: true },
  { id: 'Check-voisinage', title: 'Check voisinage', icon: 'users', tone: 'amber', referenceLabel: 'N° intervention', metricLabel: 'Voisins KO', showDepartement: false },
  { id: 'Expertises SAV', title: 'Expertises SAV', icon: 'wrench', tone: 'ink', referenceLabel: 'N° intervention', showDepartement: false },
  { id: 'Taux de coupures', title: 'Taux de coupures', icon: 'pulse', tone: 'emerald', referenceLabel: 'ID RDV', metricLabel: 'Clients coupés', showDepartement: true },
];

export const findSheet = (id: string) => CQ_SHEETS.find((sheet) => sheet.id === id) ?? CQ_SHEETS[0];
