import type { CardTone } from '@/components/cards/cardTones';

/** Contrat commun des cartes de statistique : elles sont interchangeables dans une rangée. */
export interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone?: CardTone;
  chip?: string;
  footnote?: string;
}
