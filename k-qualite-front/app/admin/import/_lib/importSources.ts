import {
  importCadrageExcel,
  importCqPartenaireExcel,
  importErreursExcel,
  importGemNokExcel,
  importIncoherencePtoExcel,
  importMultiCqExcel,
  importSacliPartenaireExcel,
  importSarcliPartenaireExcel,
  importSavExcel,
  importSingleCqExcel,
  importTauxPlainteExcel,
} from '@/services/apiService';
import type { LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import type { CardTone } from '@/components/cards/cardTones';

export interface ImportSummary {
  totalLignes: number;
  lignesInserees: number;
  lignesRejetees: number;
}

export interface ImportSource {
  key: string;
  title: string;
  hint: string;
  icon: LuxeIconName;
  tone: CardTone;
  accept: string;
  run: (file: File, month: number, year: number) => Promise<{ data: ImportSummary }>;
}

export interface ImportGroup {
  key: string;
  eyebrow: string;
  title: string;
  sources: ImportSource[];
}

const SPREADSHEET = '.csv,.xlsx,.xls';
const EXCEL = '.xlsx,.xls';

/** Catalogue des imports : une entrée = une carte, regroupées par famille. */
export const IMPORT_GROUPS: ImportGroup[] = [
  {
    key: 'principal',
    eyebrow: 'Sources principales',
    title: 'Fichiers agrégateurs',
    sources: [
      { key: 'ERREURS', title: 'Matrice des erreurs', hint: 'ID RDV, KYN, catégorie, impact (€).', icon: 'warning', tone: 'ruby', accept: SPREADSHEET, run: (file) => importErreursExcel(file) },
      { key: 'MULTI_CQ', title: 'CQ global (multi-feuilles)', hint: 'Audits, voisinage, expertises, coupures.', icon: 'layers', tone: 'emerald', accept: EXCEL, run: importMultiCqExcel },
      { key: 'CQ_PARTENAIRE', title: 'CQ partenaires (fichier 2)', hint: 'PLP, Hotline, Construction, Rang 2.', icon: 'table', tone: 'amber', accept: SPREADSHEET, run: importCqPartenaireExcel },
      { key: 'SAV', title: 'Indicateurs SAV', hint: 'SATCLI, sécurisation, TNH SAV, CCR, perf.', icon: 'wrench', tone: 'ink', accept: SPREADSHEET, run: importSavExcel },
    ],
  },
  {
    key: 'cq-isoles',
    eyebrow: 'Feuilles séparées',
    title: 'Imports CQ isolés',
    sources: [
      { key: 'Audits tech', title: 'Audits techniques', hint: 'Import isolé de la feuille Audits.', icon: 'columns', tone: 'gold', accept: EXCEL, run: (file, m, y) => importSingleCqExcel(file, m, y, 'Audits tech') },
      { key: 'Check-voisinage', title: 'Check voisinage', hint: 'Import isolé de la feuille Voisinage.', icon: 'users', tone: 'amber', accept: EXCEL, run: (file, m, y) => importSingleCqExcel(file, m, y, 'Check-voisinage') },
      { key: 'Expertises SAV', title: 'Expertises SAV', hint: 'Import isolé de la feuille Expertises.', icon: 'wrench', tone: 'ink', accept: EXCEL, run: (file, m, y) => importSingleCqExcel(file, m, y, 'Expertises SAV') },
      { key: 'Taux de coupures', title: 'Taux de coupures', hint: 'Import isolé de la feuille Coupures.', icon: 'pulse', tone: 'emerald', accept: EXCEL, run: (file, m, y) => importSingleCqExcel(file, m, y, 'Taux de coupures') },
    ],
  },
  {
    key: 'racc',
    eyebrow: 'Indicateurs RACC',
    title: 'Qualité & conformité',
    sources: [
      { key: 'SACLI', title: 'SACLI (positif)', hint: 'Notes globales égales à 5.', icon: 'checkCircle', tone: 'emerald', accept: SPREADSHEET, run: importSacliPartenaireExcel },
      { key: 'SARCLI', title: 'SARCLI (négatif)', hint: 'Notes globales égales à 4 ou 5.', icon: 'warning', tone: 'amber', accept: SPREADSHEET, run: importSarcliPartenaireExcel },
      { key: 'INCOHERENCE_PTO', title: 'Incohérences PTO', hint: 'Détection des incohérences PTO.', icon: 'alert', tone: 'ruby', accept: SPREADSHEET, run: importIncoherencePtoExcel },
      { key: 'GEM_NOK', title: 'GEM NOK', hint: 'Filtres TVC avec drapeau GEM.', icon: 'zap', tone: 'ruby', accept: SPREADSHEET, run: importGemNokExcel },
      { key: 'CADRAGE', title: 'Score cadrage', hint: 'Données MAL_CADREE (0 ou 1).', icon: 'table', tone: 'gold', accept: SPREADSHEET, run: importCadrageExcel },
      { key: 'TAUX_PLAINTE', title: 'Taux de plainte', hint: 'Volumes de tickets qualité.', icon: 'message', tone: 'gold', accept: SPREADSHEET, run: importTauxPlainteExcel },
    ],
  },
];

export const PURGE_OPTIONS = [
  { value: 'ALL', label: 'Tout vider (critique)' },
  { value: 'ERREURS', label: 'Erreurs classiques' },
  { value: 'MULTI_CQ', label: 'Multi-feuilles CQ' },
  { value: 'CQ_PARTENAIRE', label: 'Fichier 2 (PLP, Hotline…)' },
  { value: 'SACLI', label: 'SACLI' },
  { value: 'SARCLI', label: 'SARCLI' },
  { value: 'INCOHERENCE_PTO', label: 'Incohérence PTO' },
  { value: 'GEM_NOK', label: 'GEM NOK' },
  { value: 'CADRAGE', label: 'Cadrage' },
  { value: 'TAUX_PLAINTE', label: 'Taux de plainte' },
  { value: 'SAV', label: 'Fichier SAV' },
];
