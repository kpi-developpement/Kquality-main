'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  getAdminUsers,
  getAllContestations,
  getArticles,
  getContratQualityPeriods,
  getContratQualityScorecards,
  getDashboardData,
  getFullImageUrl,
  getPenaltyPeriod,
} from '@/services/apiService';
import type { ArticleDTO, DashboardPartenaireDTO } from '@/types/api';
import type { CqPartnerScorecard, CqPeriodScorecards } from '@/types/contratQuality';
import type { PenaltyPeriod } from '@/types/penalites';
import { portalsFor, type AppPortal, type AppRole, type PortalMetric } from '@/lib/appAtlas';
import { formatCount, formatSignedPct, periodLabel } from '@/lib/contratQuality';
import { formatAmount, summarize } from '@/lib/penalties';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import NewsEditorialCard from '@/components/cards/NewsEditorialCard/NewsEditorialCard';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import GreetingHeroCard from '../GreetingHeroCard/GreetingHeroCard';
import PulseStatTile from '../PulseStatTile/PulseStatTile';
import PulseMarquee from '../PulseMarquee/PulseMarquee';
import QuickPortalTile from '../QuickPortalTile/QuickPortalTile';
import AppJourneyRail from '../AppJourneyRail/AppJourneyRail';
import styles from './HomeCommandDeck.module.css';

interface HomeSnapshot {
  cq: CqPeriodScorecards | null;
  penalties: PenaltyPeriod | null;
  pendingContestations: number | null;
  users: number | null;
  articles: ArticleDTO[];
  dashboard: DashboardPartenaireDTO | null;
}

const EMPTY: HomeSnapshot = { cq: null, penalties: null, pendingContestations: null, users: null, articles: [], dashboard: null };

const ROLE_LABEL: Record<AppRole, string> = { ADMIN: 'Administrateur', PARTENAIRE: 'Partenaire', PILOTE: 'Pilote' };

const settle = <T,>(p: Promise<T>): Promise<T | null> => p.then((v) => v).catch(() => null);

function displayName(email: string | undefined): string {
  if (!email) return 'bienvenue';
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return local.replace(/(^|\s)(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase()) || email;
}

/**
 * Accueil « salle des commandes » : salutation + montre vivante, pouls chiffré du mois,
 * téléscripteur en direct, mosaïque d'accès rapide (une porte par section avec son chiffre),
 * parcours de la donnée et dernières K-News. Chaque source est chargée indépendamment :
 * une API indisponible n'empêche jamais l'affichage du reste.
 */
export default function HomeCommandDeck() {
  const { user } = useAuth();
  const role = (user?.role as AppRole | undefined) ?? 'PARTENAIRE';
  const isAdmin = role === 'ADMIN';
  const isPartner = role === 'PARTENAIRE';

  const [snapshot, setSnapshot] = useState<HomeSnapshot>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [clock, setClock] = useState<{ greeting: string; date: string }>({ greeting: 'Bienvenue', date: '' });

  // Salutation et date calculées côté client (évite tout écart d'hydratation).
  useEffect(() => {
    const now = new Date();
    const h = now.getHours();
    setClock({
      greeting: h < 5 ? 'Bonne nuit' : h < 18 ? 'Bonjour' : 'Bonsoir',
      date: now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoading(true);

    const cqPromise = role === 'PILOTE'
      ? Promise.resolve(null)
      : settle(getContratQualityPeriods()).then((periods) => {
          const latest = periods ? [...new Set(periods)].sort().reverse()[0] : undefined;
          return latest ? settle(getContratQualityScorecards(latest)) : null;
        });

    Promise.all([
      cqPromise,
      role === 'PILOTE' ? Promise.resolve(null) : settle(getPenaltyPeriod()),
      isPartner ? Promise.resolve(null) : settle(getAllContestations()),
      isAdmin ? settle(getAdminUsers()) : Promise.resolve(null),
      settle(getArticles()),
      isPartner && user.partenaireId ? settle(getDashboardData(user.partenaireId)) : Promise.resolve(null),
    ]).then(([cq, penalties, contestations, users, articles, dashboard]) => {
      if (cancelled) return;
      setSnapshot({
        cq,
        penalties,
        pendingContestations: contestations ? contestations.filter((c) => c.statut === 'EN_ATTENTE').length : null,
        users: users ? users.length : null,
        articles: articles ?? [],
        dashboard,
      });
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [user, role, isAdmin, isPartner]);

  const cqCard: CqPartnerScorecard | null = useMemo(() => {
    if (!snapshot.cq) return null;
    return isAdmin ? snapshot.cq.global : snapshot.cq.partners[0] ?? null;
  }, [snapshot.cq, isAdmin]);

  const leader = isAdmin ? snapshot.cq?.partners.find((p) => p.rank === 1) ?? null : null;
  const penaltySummary = useMemo(() => (snapshot.penalties ? summarize(snapshot.penalties.lignes) : null), [snapshot.penalties]);
  const penaltyMonth = snapshot.penalties?.mois ? periodLabel(snapshot.penalties.mois) : null;

  const metricFor = (metric: PortalMetric): string | undefined => {
    switch (metric) {
      case 'cq':
        return cqCard ? `Net ${formatSignedPct(cqCard.total.netPct)}` : undefined;
      case 'penalty':
        return penaltySummary ? formatAmount(penaltySummary.amount) : undefined;
      case 'contestations':
        return snapshot.pendingContestations !== null ? `${snapshot.pendingContestations} en attente` : undefined;
      case 'users':
        return snapshot.users !== null ? `${snapshot.users} comptes` : undefined;
      case 'articles':
        return `${snapshot.articles.length} publiées`;
      case 'errors':
        return snapshot.dashboard ? `${snapshot.dashboard.erreursActives} actives` : undefined;
      case 'cqForecast':
        return snapshot.dashboard ? `CQ ${snapshot.dashboard.cqPrevisionnel} %` : undefined;
      default:
        return undefined;
    }
  };

  // Faits du téléscripteur, uniquement à partir des données réellement reçues.
  const tickerItems = useMemo(() => {
    const items: string[] = [];
    if (cqCard && snapshot.cq) items.push(`ContratQuality ${periodLabel(snapshot.cq.period)} · net ${formatSignedPct(cqCard.total.netPct)}`);
    if (cqCard) items.push(`${cqCard.total.bonusCount} indicateurs en bonus · ${cqCard.total.malusCount} en malus`);
    if (leader) items.push(`En tête du réseau : ${leader.partenaire} (${formatSignedPct(leader.total.netPct)})`);
    if (!isAdmin && cqCard?.rank) items.push(`Votre rang réseau : #${cqCard.rank}`);
    if (penaltySummary && penaltyMonth) items.push(`Pénalités ${penaltyMonth} · ${formatAmount(penaltySummary.amount)} sur ${formatCount(penaltySummary.penalized)} interventions`);
    if (penaltySummary?.sheets[0]) items.push(`Feuille la plus coûteuse : ${penaltySummary.sheets[0].meta.label} (${formatAmount(penaltySummary.sheets[0].amount)})`);
    if (snapshot.pendingContestations !== null) items.push(`${snapshot.pendingContestations} contestation(s) à arbitrer`);
    if (snapshot.dashboard) items.push(`${snapshot.dashboard.erreursActives} erreur(s) active(s) · ${snapshot.dashboard.erreursUrgentes} sous 48 h`);
    if (snapshot.articles[0]) items.push(`Dernière K-News : ${snapshot.articles[0].titre}`);
    return items;
  }, [cqCard, snapshot, leader, isAdmin, penaltySummary, penaltyMonth]);

  const portals: AppPortal[] = portalsFor(role);
  const headline = isAdmin
    ? 'Votre salle des commandes : l’état du réseau en un regard et chaque espace de K-Qualité à portée de clic.'
    : role === 'PILOTE'
      ? 'Les contestations du réseau vous attendent : arbitrez, tracez, exportez.'
      : 'Votre qualité, vos indicateurs et votre exposition du mois, réunis sur une seule page.';

  const dash = '—';
  const tiles = isAdmin
    ? [
        { icon: 'target' as const, label: 'Net ContratQuality', value: cqCard ? formatSignedPct(cqCard.total.netPct) : dash, hint: snapshot.cq ? `${formatCount(snapshot.cq.partnerCount)} partenaires · ${periodLabel(snapshot.cq.period)}` : 'Service indisponible', tone: 'gold' as const },
        { icon: 'money' as const, label: 'Pénalités du mois', value: penaltySummary ? formatAmount(penaltySummary.amount) : dash, hint: penaltySummary ? `${formatCount(penaltySummary.penalized)} interventions · ${penaltyMonth ?? ''}` : 'Service indisponible', tone: 'ruby' as const },
        { icon: 'scale' as const, label: 'Contestations', value: snapshot.pendingContestations !== null ? String(snapshot.pendingContestations) : dash, hint: 'En attente d’arbitrage', tone: 'sapphire' as const },
      ]
    : role === 'PILOTE'
      ? [
          { icon: 'scale' as const, label: 'Contestations', value: snapshot.pendingContestations !== null ? String(snapshot.pendingContestations) : dash, hint: 'En attente d’arbitrage', tone: 'sapphire' as const },
          { icon: 'message' as const, label: 'K-News', value: String(snapshot.articles.length), hint: 'Articles publiés', tone: 'gold' as const },
        ]
      : [
          { icon: 'target' as const, label: 'CQ prévisionnel', value: snapshot.dashboard ? `${snapshot.dashboard.cqPrevisionnel} %` : dash, hint: snapshot.dashboard ? `Objectif ${snapshot.dashboard.objectifCq} %` : 'Indisponible', tone: 'emerald' as const, gauge: snapshot.dashboard ? snapshot.dashboard.cqPrevisionnel / 100 : undefined },
          { icon: 'pulse' as const, label: 'Net ContratQuality', value: cqCard ? formatSignedPct(cqCard.total.netPct) : dash, hint: cqCard?.rank ? `Rang #${cqCard.rank} du réseau` : 'Fiche du mois', tone: 'gold' as const },
          { icon: 'money' as const, label: 'Pénalités du mois', value: penaltySummary ? formatAmount(penaltySummary.amount) : dash, hint: penaltySummary ? `${formatCount(penaltySummary.penalized)} interventions pénalisées` : 'Indisponible', tone: 'ruby' as const },
        ];

  return (
    <PageFrame>
      <div className={styles.deckGrid} data-reveal-skip>
        <div className={styles.heroCell}>
          <GreetingHeroCard
            greeting={clock.greeting}
            name={displayName(user?.email)}
            roleLabel={ROLE_LABEL[role]}
            dateLabel={clock.date}
            headline={headline}
          >
            <span className={styles.heroChip}>
              <LuxeIcon name="compass" size={14} />
              {portals.length} espaces disponibles
            </span>
            {snapshot.articles.length > 0 && (
              <span className={styles.heroChip}>
                <LuxeIcon name="message" size={14} />
                {snapshot.articles.length} K-News
              </span>
            )}
          </GreetingHeroCard>
        </div>

        <div className={styles.pulseColumn}>
          {tiles.map((tile, i) => (
            <SpotlightCard key={tile.label} delayIndex={i + 1}>
              <PulseStatTile {...tile} value={loading ? '…' : tile.value} />
            </SpotlightCard>
          ))}
        </div>
      </div>

      <div className={styles.marqueeRow}>
        <PulseMarquee items={loading ? ['Synchronisation des données du réseau…'] : tickerItems.length ? tickerItems : ['Bienvenue sur K-Qualité']} />
      </div>

      <section className={styles.portalSection} aria-labelledby="home-portals-title">
        <header className={styles.sectionHeader}>
          <p className={styles.sectionEyebrow}>Accès rapide</p>
          <h2 id="home-portals-title" className={styles.sectionTitle}>Tout K-Qualité, porte par porte</h2>
        </header>
        <div className={styles.portalMosaic}>
          {portals.map((portal, i) => (
            <QuickPortalTile key={portal.href} portal={portal} index={i} metric={loading ? undefined : metricFor(portal.metric)} />
          ))}
        </div>
      </section>

      <div className={styles.journeyRow}>
        <AppJourneyRail />
      </div>

      {snapshot.articles.length > 0 && (
        <section className={styles.newsSection} aria-labelledby="home-news-title">
          <header className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>K-News</p>
            <div className={styles.sectionTitleRow}>
              <h2 id="home-news-title" className={styles.sectionTitle}>Dernières nouvelles du réseau</h2>
              <Link href={isAdmin ? '/admin/blog' : '/dashboard'} className={styles.sectionLink} data-no-morph>
                Tout voir <LuxeIcon name="arrowRight" size={15} />
              </Link>
            </div>
          </header>
          <div className={styles.newsGrid}>
            {snapshot.articles.slice(0, 3).map((a) => (
              <NewsEditorialCard
                key={a.id}
                href={`/dashboard/blog/${a.id}`}
                title={a.titre}
                date={new Date(a.dateCreation).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                mediaUrl={a.medias?.[0] ? getFullImageUrl(a.medias[0].url) : undefined}
                mediaType={a.medias?.[0]?.type}
              />
            ))}
          </div>
        </section>
      )}
    </PageFrame>
  );
}
