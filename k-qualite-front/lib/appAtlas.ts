import type { LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';

export type AppRole = 'ADMIN' | 'PARTENAIRE' | 'PILOTE';

/** Indicateur vivant affiché sur une porte d'accès (rempli par l'accueil). */
export type PortalMetric = 'cq' | 'penalty' | 'contestations' | 'users' | 'articles' | 'errors' | 'cqForecast' | 'none';

/** Gabarit de tuile dans la mosaïque de l'accueil. */
export type PortalSize = 'grand' | 'tall' | 'wide' | 'base' | 'full';

export interface AppPortal {
  href: string;
  icon: LuxeIconName;
  title: string;
  /** Ce que contient la section, en une phrase. */
  summary: string;
  /** Ce qu'on peut y faire, en mots-clés. */
  actions: string[];
  metric: PortalMetric;
  size: PortalSize;
  finish: 'lacquer' | 'ivory' | 'porcelain' | 'gold';
}

const ADMIN_PORTALS: AppPortal[] = [
  {
    href: '/admin/vue-globale',
    icon: 'pulse',
    title: 'Supervision globale',
    summary: 'Le tableau de bord du réseau : KPI RACC et SAV, tendance six mois et registre des pénalités.',
    actions: ['KPI réseau', 'Tendance', 'Vision admin / partenaire'],
    metric: 'cq',
    size: 'grand',
    finish: 'lacquer',
  },
  {
    href: '/admin/cq-partenaire',
    icon: 'target',
    title: 'ContratQuality',
    summary: 'Classement des partenaires, 26 indicateurs, bonus et malus calculés par le moteur.',
    actions: ['Classement', 'Indicateurs', 'Techniciens', 'Export'],
    metric: 'cq',
    size: 'tall',
    finish: 'gold',
  },
  {
    href: '/admin/cq-data',
    icon: 'file',
    title: 'Pénalités',
    summary: 'Registre des interventions pénalisées par feuille et par entreprise.',
    actions: ['Audits', 'Check voisinage', 'Export'],
    metric: 'penalty',
    size: 'wide',
    finish: 'porcelain',
  },
  {
    href: '/admin',
    icon: 'scale',
    title: 'Contestations',
    summary: 'Arbitrage des contestations déposées par les partenaires.',
    actions: ['Accepter', 'Refuser', 'Exporter'],
    metric: 'contestations',
    size: 'base',
    finish: 'ivory',
  },
  {
    href: '/admin/erreurs',
    icon: 'alert',
    title: 'Anomalies',
    summary: 'Toutes les erreurs détectées, leurs preuves et leur cycle de vie.',
    actions: ['Filtrer', 'Valider', 'Consulter'],
    metric: 'none',
    size: 'base',
    finish: 'ivory',
  },
  {
    href: '/admin/import',
    icon: 'upload',
    title: 'Data Dispatcher',
    summary: 'Import des fichiers du mois : erreurs, CQ, SAV, satisfaction, PTO, cadrage.',
    actions: ['Importer', 'Purger', 'Vérifier'],
    metric: 'none',
    size: 'wide',
    finish: 'lacquer',
  },
  {
    href: '/admin/utilisateurs',
    icon: 'users',
    title: 'Contrôle des accès',
    summary: 'Comptes, rôles et permissions des partenaires et pilotes.',
    actions: ['Créer', 'Modifier', 'Révoquer'],
    metric: 'users',
    size: 'wide',
    finish: 'porcelain',
  },
  {
    href: '/admin/blog',
    icon: 'message',
    title: 'Actualités',
    summary: 'Publication des K-News lues par tout le réseau, avec suivi des lectures.',
    actions: ['Publier', 'Médias', 'Lectures'],
    metric: 'articles',
    size: 'wide',
    finish: 'gold',
  },
];

const PARTNER_PORTALS: AppPortal[] = [
  {
    href: '/dashboard',
    icon: 'target',
    title: "Vue d'ensemble",
    summary: 'Votre CQ prévisionnel, vos erreurs actives et votre exposition financière du mois.',
    actions: ['CQ prévisionnel', 'Risque', 'K-News'],
    metric: 'cqForecast',
    size: 'grand',
    finish: 'lacquer',
  },
  {
    href: '/cq-partenaire',
    icon: 'pulse',
    title: 'Indicateurs CQ',
    summary: 'Votre fiche ContratQuality : 26 indicateurs RACC et SAV, bonus, malus et techniciens.',
    actions: ['Indicateurs', 'Techniciens', 'Export'],
    metric: 'cq',
    size: 'tall',
    finish: 'gold',
  },
  {
    href: '/cq-penalites',
    icon: 'money',
    title: 'CQ & Pénalités',
    summary: 'Le détail de vos interventions pénalisées, feuille par feuille.',
    actions: ['Par feuille', 'Recherche', 'Export'],
    metric: 'penalty',
    size: 'full',
    finish: 'porcelain',
  },
  {
    href: '/erreurs',
    icon: 'alert',
    title: 'Anomalies',
    summary: 'Vos erreurs détectées, leurs preuves et la contestation en ligne.',
    actions: ['Consulter', 'Contester', 'Suivre'],
    metric: 'errors',
    size: 'base',
    finish: 'ivory',
  },
  {
    href: '/cq-details',
    icon: 'file',
    title: 'Détails CQ',
    summary: 'Les lignes de contrôle qualité par feuille, contestables une à une.',
    actions: ['Feuilles', 'Contester'],
    metric: 'none',
    size: 'base',
    finish: 'ivory',
  },
];

const PILOT_PORTALS: AppPortal[] = [
  {
    href: '/admin',
    icon: 'scale',
    title: 'Gestion des contestations',
    summary: 'Arbitrage des contestations déposées par les partenaires.',
    actions: ['Accepter', 'Refuser', 'Exporter'],
    metric: 'contestations',
    size: 'grand',
    finish: 'lacquer',
  },
];

export function portalsFor(role: AppRole | undefined): AppPortal[] {
  if (role === 'ADMIN') return ADMIN_PORTALS;
  if (role === 'PILOTE') return PILOT_PORTALS;
  return PARTNER_PORTALS;
}

/** Parcours de la donnée dans K-Qualité, affiché comme un rail horloger. */
export const APP_JOURNEY: { icon: LuxeIconName; title: string; text: string }[] = [
  { icon: 'upload', title: 'Import', text: 'Les fichiers du mois entrent par le Data Dispatcher.' },
  { icon: 'checkShield', title: 'Contrôle', text: 'Erreurs et lignes CQ sont détectées et rattachées.' },
  { icon: 'scale', title: 'Contestation', text: 'Le partenaire conteste, l’admin arbitre.' },
  { icon: 'money', title: 'Pénalités', text: 'Les montants par feuille sont consolidés.' },
  { icon: 'target', title: 'ContratQuality', text: 'Bonus et malus calculés sur 26 indicateurs.' },
  { icon: 'download', title: 'Export', text: 'Fiches et registres partent en Excel.' },
];
