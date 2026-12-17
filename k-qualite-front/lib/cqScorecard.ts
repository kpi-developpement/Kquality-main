import type { CqPartenaireKpiDTO } from '@/types/api';

/**
 * Scorecard CQ partenaires (fichier 2, SACLI, SARCLI…) :
 * agrégation, règle spéciale du taux de plainte, hiérarchie Catégorie › Niveau › Indicateur.
 */

export type ScorecardDomaine = 'RACC' | 'SAV' | 'AUTRES';

export interface ScorecardRow extends CqPartenaireKpiDTO {
  isLocked: boolean;
  domaine: ScorecardDomaine;
  cat: string;
  niv: string;
  ind: string;
  catSpan: number;
  nivSpan: number;
  indSpan: number;
}

const F2_INDICATORS = ['PLP', 'HOTLINE', 'CONSTRUCTION', 'RANG_2'];
const NOK_INDICATORS = ['SARCLI', 'TAUX PLAINTE', 'GEM NOK', 'INCOHERENCE PTO'];

export const GLOBAL_PARTNER_LABEL = 'Vue globale (tous)';

const ratio = (num: number, denum: number) => (denum > 0 ? Number(((num / denum) * 100).toFixed(2)) : 0);

/** Additionne num/denum de tous les partenaires par indicateur × zone, puis recalcule le résultat. */
export function aggregateAllPartners(rows: CqPartenaireKpiDTO[]): CqPartenaireKpiDTO[] {
  const byKey = new Map<string, CqPartenaireKpiDTO>();
  rows.forEach((row, index) => {
    const key = `${row.indicateur}-${row.zone}`;
    const current = byKey.get(key) ?? { ...row, id: -(index + 1), partenaireNom: GLOBAL_PARTNER_LABEL, num: 0, denum: 0, resultat: 0 };
    current.num += row.num;
    current.denum += row.denum;
    byKey.set(key, current);
  });
  return [...byKey.values()].map((row) => ({ ...row, resultat: ratio(row.num, row.denum) }));
}

/** Recalcule le résultat de chaque ligne à partir de num / denum. */
export function recomputeResults(rows: CqPartenaireKpiDTO[]): CqPartenaireKpiDTO[] {
  return rows.map((row) => ({ ...row, resultat: ratio(row.num, row.denum) }));
}

/** Le taux de plainte se rapporte au volume du fichier 2 (PLP, Hotline, Construction, Rang 2) du même partenaire. */
export function applyTauxPlainte(rows: CqPartenaireKpiDTO[]): (CqPartenaireKpiDTO & { isLocked: boolean })[] {
  return rows.map((row) => {
    if (row.indicateur !== 'TAUX_PLAINTE') return { ...row, isLocked: false };
    const f2Denum = rows
      .filter((d) => d.partenaireNom === row.partenaireNom && F2_INDICATORS.includes(d.indicateur))
      .reduce((sum, d) => sum + d.denum, 0);
    return { ...row, denum: f2Denum, resultat: ratio(row.num, f2Denum), isLocked: f2Denum === 0 };
  });
}

function mapIndicateur(indicateur: string): { domaine: ScorecardDomaine; cat: string; niv: string; ind: string } {
  const i = indicateur.toUpperCase();
  if (['PLP', 'HOTLINE', 'CONSTRUCTION'].includes(i)) return { domaine: 'RACC', cat: 'PERF', niv: 'RANG 1', ind: i };
  if (i === 'RANG_2') return { domaine: 'RACC', cat: 'PERF', niv: 'RANG 2', ind: 'RANG 2' };
  if (i === 'TNH') return { domaine: 'RACC', cat: 'PERF', niv: 'TNH', ind: 'TNH' };
  if (['SACLI', 'SARCLI', 'TAUX_PLAINTE'].includes(i)) return { domaine: 'RACC', cat: 'QUALITE', niv: 'GLOBAL', ind: i.replace('_', ' ') };
  if (['GEM_NOK', 'INCOHERENCE_PTO', 'CADRAGE'].includes(i)) return { domaine: 'RACC', cat: 'CONFORMITE', niv: 'GLOBAL', ind: i.replace('_', ' ') };
  if (['SATCLI_SAV', 'CCR'].includes(i)) return { domaine: 'SAV', cat: 'QUALITE', niv: 'GLOBAL', ind: i.replace('_', ' ') };
  if (['SECURISATION', 'TNH_SAV', 'SAV_PERF'].includes(i)) return { domaine: 'SAV', cat: 'PERF', niv: 'GLOBAL', ind: i.replace('_', ' ') };
  return { domaine: 'AUTRES', cat: 'AUTRES', niv: 'GLOBAL', ind: i };
}

const CAT_ORDER = ['PERF', 'QUALITE', 'CONFORMITE', 'AUTRES'];
const NIV_ORDER = ['RANG 1', 'RANG 2', 'TNH', 'GLOBAL'];
const IND_ORDER = ['PLP', 'HOTLINE', 'CONSTRUCTION', 'RANG 2', 'TNH', 'SACLI', 'SARCLI', 'TAUX PLAINTE', 'GEM NOK', 'INCOHERENCE PTO', 'CADRAGE', 'SATCLI SAV', 'SECURISATION', 'TNH SAV', 'CCR', 'SAV PERF'];

/** Lignes d'un domaine, triées, avec rowSpan des groupes. */
export function buildScorecardRows(rows: (CqPartenaireKpiDTO & { isLocked: boolean })[], domaine: ScorecardDomaine): ScorecardRow[] {
  const mapped = rows
    .map((row) => ({ ...row, ...mapIndicateur(row.indicateur) }))
    .filter((row) => row.domaine === domaine)
    .sort(
      (a, b) =>
        CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat) ||
        NIV_ORDER.indexOf(a.niv) - NIV_ORDER.indexOf(b.niv) ||
        IND_ORDER.indexOf(a.ind) - IND_ORDER.indexOf(b.ind) ||
        a.zone.localeCompare(b.zone)
    );

  const result: ScorecardRow[] = [];
  for (const cat of new Set(mapped.map((r) => r.cat))) {
    const cRows = mapped.filter((r) => r.cat === cat);
    [...new Set(cRows.map((r) => r.niv))].forEach((niv, nivIdx) => {
      const nRows = cRows.filter((r) => r.niv === niv);
      [...new Set(nRows.map((r) => r.ind))].forEach((ind, indIdx) => {
        const iRows = nRows.filter((r) => r.ind === ind);
        iRows.forEach((row, rowIdx) => {
          result.push({
            ...row,
            catSpan: nivIdx === 0 && indIdx === 0 && rowIdx === 0 ? cRows.length : 0,
            nivSpan: indIdx === 0 && rowIdx === 0 ? nRows.length : 0,
            indSpan: rowIdx === 0 ? iRows.length : 0,
          });
        });
      });
    });
  }
  return result;
}

/** Pour les indicateurs "NOK" (RACC), plus bas = mieux. */
export const isNokScorecardIndicator = (row: ScorecardRow) => row.domaine === 'RACC' && NOK_INDICATORS.includes(row.ind);

export function scorecardTone(resultat: number, nok: boolean): 'emerald' | 'amber' | 'ruby' {
  if (nok) return resultat < 5 ? 'emerald' : resultat < 10 ? 'amber' : 'ruby';
  return resultat >= 90 ? 'emerald' : resultat >= 75 ? 'amber' : 'ruby';
}

export function averageResult(rows: CqPartenaireKpiDTO[]): number {
  return rows.length > 0 ? rows.reduce((sum, d) => sum + (d.resultat || 0), 0) / rows.length : 0;
}
