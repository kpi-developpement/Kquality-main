import type { LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import type { PenaltyLine } from '@/types/penalites';
import { humanize } from '@/lib/format';

export interface SheetMeta {
  key: string;
  label: string;
  icon: LuxeIconName;
}

const KNOWN_SHEETS: Record<string, Omit<SheetMeta, 'key'>> = {
  audits: { label: 'Audits techniques', icon: 'columns' },
  check: { label: 'Check voisinage', icon: 'users' },
  expertises: { label: 'Expertises SAV', icon: 'wrench' },
  sav: { label: 'Expertises SAV', icon: 'wrench' },
  coupures: { label: 'Taux de coupures', icon: 'pulse' },
};

export function sheetMeta(feuille: string | null | undefined): SheetMeta {
  const key = (feuille ?? 'autre').toLowerCase();
  const known = KNOWN_SHEETS[key] ?? Object.entries(KNOWN_SHEETS).find(([k]) => key.startsWith(k))?.[1];
  return { key, label: known?.label ?? humanize(feuille ?? 'Autre'), icon: known?.icon ?? 'file' };
}

/** Palier visuel d'un montant : sert à teinter barres et montants. */
export type AmountTier = 'none' | 'low' | 'mid' | 'high';

export function amountTier(montant: number): AmountTier {
  if (montant <= 0) return 'none';
  if (montant <= 30) return 'low';
  if (montant <= 100) return 'mid';
  return 'high';
}

const EURO = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
export const formatAmount = (value: number) => `${EURO.format(value)} €`;

export interface SheetTotal {
  meta: SheetMeta;
  count: number;
  penalized: number;
  amount: number;
}

export interface PartnerPenaltyTotal {
  entreprise: string;
  lines: number;
  penalized: number;
  amount: number;
  bySheet: Record<string, number>;
}

export interface PenaltySummary {
  lines: number;
  penalized: number;
  amount: number;
  average: number;
  maxAmount: number;
  sheets: SheetTotal[];
}

export function summarize(lines: PenaltyLine[]): PenaltySummary {
  const sheets = new Map<string, SheetTotal>();
  let amount = 0;
  let penalized = 0;
  let maxAmount = 0;
  for (const l of lines) {
    const meta = sheetMeta(l.feuille);
    const s = sheets.get(meta.key) ?? { meta, count: 0, penalized: 0, amount: 0 };
    s.count++;
    s.amount += l.montant;
    if (l.montant > 0) {
      s.penalized++;
      penalized++;
    }
    sheets.set(meta.key, s);
    amount += l.montant;
    maxAmount = Math.max(maxAmount, l.montant);
  }
  return {
    lines: lines.length,
    penalized,
    amount,
    average: penalized > 0 ? amount / penalized : 0,
    maxAmount,
    sheets: [...sheets.values()].sort((a, b) => b.amount - a.amount),
  };
}

export function partnerTotals(lines: PenaltyLine[]): PartnerPenaltyTotal[] {
  const map = new Map<string, PartnerPenaltyTotal>();
  for (const l of lines) {
    const name = l.entreprise || 'Inconnu';
    const p = map.get(name) ?? { entreprise: name, lines: 0, penalized: 0, amount: 0, bySheet: {} };
    p.lines++;
    p.amount += l.montant;
    if (l.montant > 0) p.penalized++;
    const key = sheetMeta(l.feuille).key;
    p.bySheet[key] = (p.bySheet[key] ?? 0) + l.montant;
    map.set(name, p);
  }
  return [...map.values()].sort((a, b) => b.amount - a.amount || a.entreprise.localeCompare(b.entreprise));
}

/** "kyntus" → "Kyntus", "atlas telecom" → "Atlas Telecom" (les noms arrivent en minuscules). */
export function companyName(name: string): string {
  return name.replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}
