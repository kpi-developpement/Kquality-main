/** Formatage partagé : montants, dates et listes de périodes. */

const EURO = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

/** Montant de pénalité affiché en négatif ("−1 250 €"), zéro neutre. */
export function formatPenalty(value: number | null | undefined): string {
  const amount = Math.abs(value ?? 0);
  return amount === 0 ? '0 €' : `−${EURO.format(amount)} €`;
}

/** Montant positif simple ("1 250 €"). */
export function formatEuro(value: number | null | undefined): string {
  return `${EURO.format(value ?? 0)} €`;
}

export function formatNumber(value: number | null | undefined): string {
  return EURO.format(value ?? 0);
}

export function formatDate(value: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', options ?? { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export const monthLabel = (month: number) => MONTH_NAMES[month - 1] ?? `Mois ${month}`;

export const MONTH_OPTIONS = MONTH_NAMES.map((label, index) => ({ value: index + 1, label }));

export const YEAR_OPTIONS = [2024, 2025, 2026, 2027].map((year) => ({ value: year, label: String(year) }));

export const MONTH_OPTIONS_WITH_ALL = [{ value: 0, label: 'Tous les mois' }, ...MONTH_OPTIONS];

export const YEAR_OPTIONS_WITH_ALL = [{ value: 0, label: 'Toutes les années' }, ...YEAR_OPTIONS];

export const currentMonth = () => new Date().getMonth() + 1;
export const currentYear = () => new Date().getFullYear();

/** Libellé lisible d'une constante ("A_ANALYSER" → "A analyser"). */
export function humanize(code: string | null | undefined): string {
  if (!code) return '—';
  const text = code.replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Monogramme (1 à 2 lettres) pour les pastilles d'identité. */
export function monogram(name: string | null | undefined): string {
  if (!name) return '·';
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '·';
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
}
