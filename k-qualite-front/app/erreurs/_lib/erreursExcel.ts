import type { ErreurResponseDTO } from '@/types/api';
import { exportSheet, readFirstSheet } from '@/lib/excel';

export const EXPORT_COLUMNS = [
  { id: 'dateDetection', label: 'Date détection' },
  { id: 'technicienNomComplet', label: 'Technicien' },
  { id: 'categorie', label: 'Catégorie' },
  { id: 'regleDescription', label: 'Sous-catégorie' },
  { id: 'impactEstime', label: 'Impact (€)' },
  { id: 'statut', label: 'Statut' },
] as const;

export type ExportColumnId = (typeof EXPORT_COLUMNS)[number]['id'];

export interface ContestQueueItem {
  erreurId: number;
  eps: string;
  categorie: string;
  impact: number;
  analyse: string;
  needsPhoto: boolean;
  photoFile: File | null;
}

/** Excel d'analyse : colonnes choisies + 3 colonnes de réponse (décision, analyse, preuve photo). */
export function exportErreurs(erreurs: ErreurResponseDTO[], columns: ExportColumnId[], month: number, year: number) {
  const rows = erreurs.map((err) => {
    const row: Record<string, unknown> = { 'Dossier (EPS)': err.dossierReference };
    if (columns.includes('dateDetection')) row['Date Détection'] = new Date(err.dateDetection).toLocaleDateString('fr-FR');
    if (columns.includes('technicienNomComplet')) row['Technicien'] = err.technicienNomComplet;
    if (columns.includes('categorie')) row['Catégorie'] = err.categorie || 'N/A';
    if (columns.includes('regleDescription')) row['Sous Catégorie'] = err.regleDescription;
    if (columns.includes('impactEstime')) row['Impact (€)'] = -Math.abs(err.impactEstime);
    if (columns.includes('statut')) row['Statut'] = err.statut;
    row['Décision (CONTESTER / VALIDER)'] = '';
    row['Analyse (Votre réponse)'] = '';
    row['Preuve Photo (Mettre X)'] = '';
    return row;
  });
  return exportSheet(rows, 'Contestations', `Export_Erreurs_${month || 'ALL'}_${year || 'ALL'}.xlsx`);
}

const CONTEST_PATTERN = /(conteste|contester|ko|non|faux|refus|injustifi|rejet|erreur)/i;
const VALIDATE_PATTERN = /(valide|valider|ok|oui|vrai|accepte|justifi|confirm)/i;
const PHOTO_YES = ['x', 'oui', '1', 'true', 'vrai'];

const findKey = (row: Record<string, unknown>, ...needles: string[]) =>
  Object.keys(row).find((key) => needles.some((needle) => key.toLowerCase().includes(needle)));

function intentOf(decision: string, analyse: string): 'CONTEST' | 'VALIDATE' | null {
  if (CONTEST_PATTERN.test(decision)) return 'CONTEST';
  if (VALIDATE_PATTERN.test(decision)) return 'VALIDATE';
  if (CONTEST_PATTERN.test(analyse)) return 'CONTEST';
  if (VALIDATE_PATTERN.test(analyse)) return 'VALIDATE';
  return null;
}

/** Lit le fichier rempli par le partenaire : dossiers à contester (avec ou sans preuve) et dossiers à valider. */
export async function parseDecisionsFile(file: File, erreurs: ErreurResponseDTO[]) {
  const rows = await readFirstSheet<Record<string, unknown>>(file);
  const contestQueue: ContestQueueItem[] = [];
  const validateQueue: number[] = [];

  rows.forEach((row) => {
    const epsKey = findKey(row, 'dossier', 'eps');
    if (!epsKey) return;
    const decisionKey = findKey(row, 'décision', 'decision', 'action', 'statut');
    const analyseKey = findKey(row, 'analyse', 'commentaire', 'réponse');
    const photoKey = findKey(row, 'preuve', 'photo');

    const decision = decisionKey ? String(row[decisionKey]).toLowerCase() : '';
    const analyse = analyseKey ? String(row[analyseKey]).toLowerCase() : '';
    const intent = intentOf(decision, analyse);
    if (!intent) return;

    const erreur = erreurs.find((e) => e.dossierReference === row[epsKey]);
    if (!erreur || (erreur.statut !== 'NOUVEAU' && erreur.statut !== 'A_ANALYSER')) return;

    if (intent === 'VALIDATE') {
      validateQueue.push(erreur.id);
      return;
    }
    const photo = photoKey ? String(row[photoKey]).trim().toLowerCase() : '';
    contestQueue.push({
      erreurId: erreur.id,
      eps: erreur.dossierReference,
      categorie: erreur.categorie || 'N/A',
      impact: Math.abs(erreur.impactEstime),
      analyse: analyse || 'Contestation par lot',
      needsPhoto: PHOTO_YES.includes(photo),
      photoFile: null,
    });
  });

  return { contestQueue, validateQueue };
}
