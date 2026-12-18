"use client";
import { CircleAlert, DollarSign, Folder, Newspaper } from 'lucide-react';

import { useEffect, useState } from 'react';
import { getDashboardData, getArticles, getFullImageUrl } from '@/services/apiService';
import type { DashboardPartenaireDTO, ArticleDTO } from '@/types/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import OnyxSpotlightCard from '@/components/cards/OnyxSpotlightCard/OnyxSpotlightCard';
import ProgressRingCard from '@/components/cards/ProgressRingCard/ProgressRingCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import GlassPanelCard from '@/components/cards/GlassPanelCard/GlassPanelCard';
import NewsEditorialCard from '@/components/cards/NewsEditorialCard/NewsEditorialCard';
import styles from './Dashboard.module.css';

const ICON_MONEY = <DollarSign strokeWidth={2.2} />;
const ICON_ALERT = <CircleAlert strokeWidth={2.2} />;
const ICON_FOLDER = <Folder strokeWidth={2.2} />;
const ICON_NEWS = <Newspaper strokeWidth={2.2} />;

const formatPenalty = (val: number) => (val === 0 ? '0 €' : `−${Math.abs(val).toLocaleString('fr-FR')} €`);
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardPartenaireDTO | null>(null);
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.partenaireId) return;
    setLoading(true);
    getDashboardData(user.partenaireId).then(setData).catch(console.error).finally(() => setLoading(false));
    getArticles().then(setArticles).catch(console.error);
  }, [user]);

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <PageHeader eyebrow="Portail qualité" title="Vue d’ensemble" subtitle="Vos performances et votre exposition financière pour la période en cours." />

        {loading || !data ? (
          <div className={styles.dashboardSkeleton} aria-busy="true">
            {[0, 1, 2, 3].map((i) => <span key={i} className={styles.skeletonTile} />)}
          </div>
        ) : (
          <div className={styles.kpiGrid}>
            <div className={styles.heroSlot}>
              <SpotlightCard delayIndex={1} maxTilt={3}>
                <OnyxSpotlightCard
                  label="Risque financier · pénalités estimées"
                  value={formatPenalty(data.penalitesEstimees)}
                  caption={`Estimation à la clôture · statut ${data.statutPenalites?.toLowerCase() ?? '—'}`}
                  icon={ICON_MONEY}
                />
              </SpotlightCard>
            </div>
            <SpotlightCard delayIndex={2}>
              <ProgressRingCard
                label="CQ prévisionnel"
                percent={data.cqPrevisionnel}
                caption={`Objectif ${data.objectifCq} % · écart ${data.ecartCq}`}
                tone={data.cqPrevisionnel >= data.objectifCq ? 'emerald' : 'gold'}
              />
            </SpotlightCard>
            <SpotlightCard delayIndex={3}>
              <TicketStubCard
                label="Erreurs actives"
                value={data.erreursActives.toLocaleString('fr-FR')}
                icon={ICON_ALERT}
                tone={data.erreursUrgentes > 0 ? 'ruby' : 'emerald'}
                chip={data.erreursUrgentes > 0 ? `${data.erreursUrgentes} sous 48 h` : 'Aucune urgence'}
              />
            </SpotlightCard>
            <SpotlightCard delayIndex={4}>
              <EngravedMedallionCard
                label="Dossiers contrôlés"
                value={data.totalDossiersControles.toLocaleString('fr-FR')}
                icon={ICON_FOLDER}
                tone="gold"
                footnote="Sur la période en cours"
              />
            </SpotlightCard>
          </div>
        )}

        {articles.length > 0 && (
          <div className={styles.newsSection}>
            <GlassPanelCard eyebrow="Actualités" title="K-News & mises à jour" icon={ICON_NEWS}>
              <div className={styles.newsGrid}>
                {articles.map((a) => (
                  <NewsEditorialCard
                    key={a.id}
                    href={`/dashboard/blog/${a.id}`}
                    title={a.titre}
                    date={formatDate(a.dateCreation)}
                    mediaUrl={a.medias?.[0] ? getFullImageUrl(a.medias[0].url) : undefined}
                    mediaType={a.medias?.[0]?.type}
                  />
                ))}
              </div>
            </GlassPanelCard>
          </div>
        )}
      </div>
    </div>
  );
}
