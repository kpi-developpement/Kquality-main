/** Statuts métier → libellé et ton visuel partagés par toutes les pages. */
export type StatusTone = 'gold' | 'emerald' | 'ruby' | 'amber' | 'ink' | 'neutral';

const STATUS_MAP: Record<string, { label: string; tone: StatusTone }> = {
  NOUVEAU: { label: 'Nouveau', tone: 'gold' },
  A_ANALYSER: { label: 'À analyser', tone: 'gold' },
  CONTESTE: { label: 'En arbitrage', tone: 'amber' },
  EN_ATTENTE: { label: 'En attente', tone: 'amber' },
  EN_COURS: { label: 'En cours', tone: 'amber' },
  ANNULE: { label: 'Annulée', tone: 'emerald' },
  ACCEPTE: { label: 'Acceptée', tone: 'emerald' },
  CONFIRME: { label: 'Confirmée', tone: 'ruby' },
  REFUSE: { label: 'Refusée', tone: 'ruby' },
  CLOTURE: { label: 'Clôturée', tone: 'ink' },
  NON_CONTESTE: { label: 'Non contestée', tone: 'neutral' },
};

export function statusInfo(status: string | null | undefined): { label: string; tone: StatusTone } {
  if (!status) return STATUS_MAP.NON_CONTESTE;
  return STATUS_MAP[status] ?? { label: status.replace(/_/g, ' ').toLowerCase(), tone: 'neutral' };
}
