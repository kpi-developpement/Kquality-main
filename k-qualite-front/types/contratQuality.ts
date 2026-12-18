/** Contrat de l'API d'intégration ContratQuality Partenaire (relayée par Kquality). */

export type CqDomain = 'RACC' | 'SAV';
export type CqGroup = 'RANG_1' | 'RANG_2' | 'QUALITE' | 'SAV';
export type CqUnit = 'PERCENT' | 'RAW';
export type CqIndicatorStatus = 'BONUS' | 'MALUS' | 'NEUTRE' | 'NO_DATA';
export type CqCardKind = 'PARTENAIRE' | 'GLOBAL' | 'INCONNU';

export interface CqTarget {
  pointMin: number;
  pointMax: number;
  bonusMinPct: number;
  bonusMaxPct: number;
}

export interface CqIndicatorScore {
  id: string;
  domain: CqDomain;
  group: CqGroup;
  family: string;
  zone: string | null;
  shortLabel: string;
  label: string;
  formula: string;
  unit: CqUnit;
  higherIsBetter: boolean;
  num: number;
  denum: number;
  resultat: number;
  value: number;
  pdm: number;
  target: CqTarget;
  progress: number;
  bonusRate: number;
  bonusPct: number;
  status: CqIndicatorStatus;
}

export interface CqBalance {
  bonusPct: number;
  malusPct: number;
  netPct: number;
  bonusCount: number;
  malusCount: number;
  measuredCount: number;
}

export interface CqPartnerScorecard {
  partenaire: string;
  kind: CqCardKind;
  rank: number | null;
  rdvVolume: number;
  savVolume: number;
  racc: CqBalance;
  sav: CqBalance;
  total: CqBalance;
  indicators: CqIndicatorScore[];
}

export interface CqPeriodScorecards {
  period: string;
  generatedAt: string;
  config: { customized: boolean; updatedAt: string | null };
  partnerCount: number;
  global: CqPartnerScorecard | null;
  partners: CqPartnerScorecard[];
}

export interface CqTechnicianScore {
  kyn: string;
  nom: string;
  etat: string;
  hasActivity: boolean;
  rdvVolume: number;
  savVolume: number;
  bonusRaccPct: number;
  bonusSavPct: number;
  bonusTotalPct: number;
}
