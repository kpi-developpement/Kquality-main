import type { CqBalance, CqGroup, CqIndicatorScore, CqIndicatorStatus } from '@/types/contratQuality';
import { MONTH_NAMES } from '@/lib/format';

/** "2026-03" → "Mars 2026". */
export function periodLabel(period: string | null | undefined): string {
  if (!period) return '—';
  const [year, month] = period.split('-').map(Number);
  const name = MONTH_NAMES[(month ?? 0) - 1];
  return name ? `${name} ${year}` : period;
}

/** Points de bonus signés : +1,25 % / −0,80 % / 0,00 %. */
export function formatSignedPct(value: number | null | undefined, digits = 2): string {
  const v = Number(value ?? 0);
  const abs = Math.abs(v).toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  if (v > 0.00005) return `+${abs} %`;
  if (v < -0.00005) return `−${abs} %`;
  return `${abs} %`;
}

export function formatIndicatorValue(indicator: Pick<CqIndicatorScore, 'unit' | 'value' | 'denum'>): string {
  if (indicator.denum <= 0 && indicator.unit === 'PERCENT') return '—';
  const digits = indicator.unit === 'PERCENT' ? 2 : 2;
  const text = indicator.value.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: digits });
  return indicator.unit === 'PERCENT' ? `${text} %` : text;
}

export function formatTarget(value: number, unit: CqIndicatorScore['unit']): string {
  const text = value.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
  return unit === 'PERCENT' ? `${text} %` : text;
}

export function formatCount(value: number | null | undefined): string {
  return Number(value ?? 0).toLocaleString('fr-FR');
}

export type NetTone = 'bonus' | 'malus' | 'neutral';

export function netTone(value: number): NetTone {
  if (value > 0.00005) return 'bonus';
  if (value < -0.00005) return 'malus';
  return 'neutral';
}

export const STATUS_LABEL: Record<CqIndicatorStatus, string> = {
  BONUS: 'Bonus',
  MALUS: 'Malus',
  NEUTRE: 'Neutre',
  NO_DATA: 'Sans volume',
};

export interface IndicatorChapter {
  group: CqGroup;
  numeral: string;
  title: string;
  caption: string;
  indicators: CqIndicatorScore[];
  netPct: number;
  bonusPct: number;
  malusPct: number;
}

const CHAPTERS: { group: CqGroup; numeral: string; title: string; caption: string }[] = [
  { group: 'RANG_1', numeral: 'I', title: 'Raccordement · Rang 1', caption: 'PLP, Hotline et Construction par zone' },
  { group: 'RANG_2', numeral: 'II', title: 'Raccordement · Rang 2', caption: 'Réussite rang 2 par zone' },
  { group: 'QUALITE', numeral: 'III', title: 'Qualité raccordement', caption: 'Satisfaction, plaintes, GEM, TNH, cadrage, PTO' },
  { group: 'SAV', numeral: 'IV', title: 'Service après-vente', caption: 'Performance, sécurisation, audit, satisfaction, REE' },
];

/** Regroupe les indicateurs par chapitre (ordre du catalogue conservé) avec sous-totaux. */
export function groupIndicators(indicators: CqIndicatorScore[]): IndicatorChapter[] {
  return CHAPTERS.map((chapter) => {
    const list = indicators.filter((i) => i.group === chapter.group);
    const bonusPct = list.reduce((s, i) => s + (i.bonusPct > 0 ? i.bonusPct : 0), 0);
    const malusPct = list.reduce((s, i) => s + (i.bonusPct < 0 ? i.bonusPct : 0), 0);
    return { ...chapter, indicators: list, bonusPct, malusPct, netPct: bonusPct + malusPct };
  }).filter((c) => c.indicators.length > 0);
}

/** Initiales élégantes pour les médaillons de partenaires. */
export function partnerMonogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '—';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/* ===================== Filtre d'indicateurs (avant le tableau) ===================== */

export const INDICATOR_FILTER_ALL = 'all';

/**
 * Clés de filtre : `all`, `domain:RACC|SAV`, `group:<chapitre>`, `status:BONUS|MALUS`
 * ou `id:<indicateur>` pour un indicateur précis.
 */
export function indicatorFilterOptions(indicators: CqIndicatorScore[]): { value: string; label: string }[] {
  const options = [
    { value: INDICATOR_FILTER_ALL, label: 'Tous les indicateurs' },
    { value: 'domain:RACC', label: 'Raccordement · tous' },
    { value: 'domain:SAV', label: 'SAV · tous' },
    { value: 'status:BONUS', label: 'Seulement en bonus' },
    { value: 'status:MALUS', label: 'Seulement en malus' },
  ];
  for (const chapter of CHAPTERS) {
    if (indicators.some((i) => i.group === chapter.group)) {
      options.push({ value: `group:${chapter.group}`, label: `${chapter.numeral} · ${chapter.title}` });
    }
  }
  for (const indicator of indicators) {
    options.push({ value: `id:${indicator.id}`, label: indicator.shortLabel });
  }
  return options;
}

export function filterIndicators(indicators: CqIndicatorScore[], key: string): CqIndicatorScore[] {
  if (!key || key === INDICATOR_FILTER_ALL) return indicators;
  const [kind, value] = key.split(':');
  switch (kind) {
    case 'domain':
      return indicators.filter((i) => i.domain === value);
    case 'group':
      return indicators.filter((i) => i.group === value);
    case 'status':
      return indicators.filter((i) => i.status === value);
    case 'id':
      return indicators.filter((i) => i.id === value);
    default:
      return indicators;
  }
}

/** Bilan bonus / malus recalculé sur une sélection d'indicateurs. */
export function balanceOf(indicators: CqIndicatorScore[]): CqBalance {
  const bonusPct = indicators.reduce((s, i) => s + (i.bonusPct > 0 ? i.bonusPct : 0), 0);
  const malusPct = indicators.reduce((s, i) => s + (i.bonusPct < 0 ? i.bonusPct : 0), 0);
  return {
    bonusPct,
    malusPct,
    netPct: bonusPct + malusPct,
    bonusCount: indicators.filter((i) => i.bonusPct > 0).length,
    malusCount: indicators.filter((i) => i.bonusPct < 0).length,
    measuredCount: indicators.filter((i) => i.status !== 'NO_DATA').length,
  };
}
