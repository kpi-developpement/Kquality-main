import type { KpiArchiveDTO } from '@/types/api';

/** Processus rattachés au domaine RACC (les autres sont SAV). */
export const RACC_PROCESSUS = new Set([
  'SACLI_OK', 'SARCLI_NOK', 'GEM_NOK', 'TAUX_20J', 'ZMD_AMII', 'ZMD_RIP', 'ZTD', 'TNH',
  'PERF_RANG_1_A', 'PERF_RANG_1_B', 'PERF_RANG_1_C',
  'HOTLINE_RANG_1_A', 'HOTLINE_RANG_1_B', 'HOTLINE_RANG_1_C',
  'CONSTRUCTION_RANG_1_A', 'CONSTRUCTION_RANG_1_B', 'CONSTRUCTION_RANG_1_C',
  'PERF_RANG_2_A', 'PERF_RANG_2_B', 'PERF_RANG_2_C',
  'INCOHERENCE_PTO', 'CADRAGE', 'TAUX_PLAINTE',
]);

export type Domaine = 'RACC' | 'SAV';

export const isRacc = (processus: string) => RACC_PROCESSUS.has(processus);

interface ProcessusInfo {
  cat: string;
  niv: string;
  ind: string;
  zone: string;
}

const GLOBAL_INDICATORS: Record<string, ProcessusInfo> = {
  TNH: { cat: 'PERF', niv: 'TNH', ind: 'TNH', zone: 'GLOBAL' },
  SACLI_OK: { cat: 'QUALITE', niv: 'GLOBAL', ind: 'SACLI OK', zone: 'GLOBAL' },
  SARCLI_NOK: { cat: 'QUALITE', niv: 'GLOBAL', ind: 'SARCLI NOK', zone: 'GLOBAL' },
  TAUX_PLAINTE: { cat: 'QUALITE', niv: 'GLOBAL', ind: 'TAUX PLAINTE', zone: 'GLOBAL' },
  CCR: { cat: 'QUALITE', niv: 'GLOBAL', ind: 'CCR', zone: 'GLOBAL' },
  SATCLI_SAV: { cat: 'QUALITE', niv: 'GLOBAL', ind: 'SATCLI SAV', zone: 'GLOBAL' },
  GEM_NOK: { cat: 'CONFORMITE', niv: 'GLOBAL', ind: 'GEM NOK', zone: 'GLOBAL' },
  INCOHERENCE_PTO: { cat: 'CONFORMITE', niv: 'GLOBAL', ind: 'INCOHERENCE PTO', zone: 'GLOBAL' },
  CADRAGE: { cat: 'CONFORMITE', niv: 'GLOBAL', ind: 'CADRAGE', zone: 'GLOBAL' },
  TAUX_20J: { cat: 'DELAIS', niv: 'GLOBAL', ind: 'TAUX_20J', zone: 'GLOBAL' },
  ZMD_AMII: { cat: 'DELAIS', niv: 'GLOBAL', ind: 'ZMD_AMII', zone: 'GLOBAL' },
  ZMD_RIP: { cat: 'DELAIS', niv: 'GLOBAL', ind: 'ZMD_RIP', zone: 'GLOBAL' },
  ZTD: { cat: 'DELAIS', niv: 'GLOBAL', ind: 'ZTD', zone: 'GLOBAL' },
  SECURISATION: { cat: 'PERF', niv: 'GLOBAL', ind: 'SECURISATION', zone: 'GLOBAL' },
  TNH_SAV: { cat: 'PERF', niv: 'GLOBAL', ind: 'TNH SAV', zone: 'GLOBAL' },
  SAV_PERF: { cat: 'PERF', niv: 'GLOBAL', ind: 'SAV PERF', zone: 'GLOBAL' },
};

const RANKED_PREFIXES: { prefix: string; niv: string; ind: string }[] = [
  { prefix: 'PERF_RANG_1_', niv: 'RANG 1', ind: 'PLP' },
  { prefix: 'HOTLINE_RANG_1_', niv: 'RANG 1', ind: 'HOTLINE' },
  { prefix: 'CONSTRUCTION_RANG_1_', niv: 'RANG 1', ind: 'CONSTRUCTION' },
  { prefix: 'PERF_RANG_2_', niv: 'RANG 2', ind: 'RANG 2' },
];

export function mapProcessus(p: string): ProcessusInfo {
  const ranked = RANKED_PREFIXES.find((r) => p.startsWith(r.prefix));
  if (ranked) return { cat: 'PERF', niv: ranked.niv, ind: ranked.ind, zone: p.split('_')[3] };
  return GLOBAL_INDICATORS[p] ?? { cat: 'AUTRES', niv: 'GLOBAL', ind: p, zone: 'GLOBAL' };
}

const CAT_ORDER = ['PERF', 'QUALITE', 'CONFORMITE', 'DELAIS', 'AUTRES'];
const NIV_ORDER = ['RANG 1', 'RANG 2', 'TNH', 'GLOBAL'];
const IND_ORDER = ['PLP', 'HOTLINE', 'CONSTRUCTION', 'RANG 2', 'TNH', 'SACLI OK', 'SARCLI NOK', 'TAUX PLAINTE', 'GEM NOK', 'INCOHERENCE PTO', 'CADRAGE', 'TAUX_20J', 'ZMD_AMII', 'ZMD_RIP', 'ZTD', 'SATCLI SAV', 'SECURISATION', 'TNH SAV', 'CCR', 'SAV PERF'];

export type KpiTableRow = KpiArchiveDTO & ProcessusInfo & {
  domaine: Domaine;
  catSpan: number;
  nivSpan: number;
  indSpan: number;
};

/** Construit les lignes d'un domaine, triées et avec les rowSpan des groupes. */
export function buildDomainRows(items: KpiArchiveDTO[], domaine: Domaine): KpiTableRow[] {
  const mapped = items
    .map((item) => ({ ...item, domaine: (isRacc(item.processus) ? 'RACC' : 'SAV') as Domaine, ...mapProcessus(item.processus) }))
    .filter((r) => r.domaine === domaine)
    .sort((a, b) =>
      CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat) ||
      NIV_ORDER.indexOf(a.niv) - NIV_ORDER.indexOf(b.niv) ||
      IND_ORDER.indexOf(a.ind) - IND_ORDER.indexOf(b.ind) ||
      a.zone.localeCompare(b.zone)
    );

  const rows: KpiTableRow[] = [];
  for (const cat of new Set(mapped.map((r) => r.cat))) {
    const cRows = mapped.filter((r) => r.cat === cat);
    [...new Set(cRows.map((r) => r.niv))].forEach((niv, nivIdx) => {
      const nRows = cRows.filter((r) => r.niv === niv);
      [...new Set(nRows.map((r) => r.ind))].forEach((ind, indIdx) => {
        const iRows = nRows.filter((r) => r.ind === ind);
        iRows.forEach((row, rowIdx) => {
          rows.push({
            ...row,
            catSpan: nivIdx === 0 && indIdx === 0 && rowIdx === 0 ? cRows.length : 0,
            nivSpan: indIdx === 0 && rowIdx === 0 ? nRows.length : 0,
            indSpan: rowIdx === 0 ? iRows.length : 0,
          });
        });
      });
    });
  }
  return rows;
}

/** Score CQ d'un domaine : base 90 % + somme des bonus, plafonné à 100. */
export function domainScore(items: KpiArchiveDTO[], domaine: Domaine) {
  const bonus = items
    .filter((i) => (domaine === 'RACC') === isRacc(i.processus))
    .reduce((sum, i) => sum + i.bonus, 0);
  return { bonus, score: Math.min(100, 90 + bonus) };
}

/** Ton de jauge : pour les indicateurs "NOK", plus bas = mieux. */
export function gaugeTone(resultat: number, isNokIndicator: boolean): 'emerald' | 'amber' | 'ruby' {
  if (isNokIndicator) return resultat < 5 ? 'emerald' : resultat < 10 ? 'amber' : 'ruby';
  return resultat >= 90 ? 'emerald' : resultat >= 75 ? 'amber' : 'ruby';
}

export const isNokIndicator = (ind: string) => ind.includes('NOK') || ind.includes('PLAINTE') || ind.includes('INCOHERENCE');
