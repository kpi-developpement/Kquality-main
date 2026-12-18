/** Pénalités par intervention (API externe relayée par Kquality). */
export interface PenaltyLine {
  entreprise: string;
  mois: string;
  feuille: string;
  idIntervention: string;
  kyn: string | null;
  montant: number;
}

export interface PenaltyPeriod {
  entreprise: string;
  mois: string | null;
  moisDisponibles: string[];
  lignes: PenaltyLine[];
}
