'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createArticle, deleteArticle, getArticles, getArticleViews, getFullImageUrl } from '@/services/apiService';
import type { ArticleDTO, ArticleViewDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import ConfirmDialog from '@/components/ui/ConfirmDialog/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import ArticleAdminCard from '@/components/cards/ArticleAdminCard/ArticleAdminCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import { formatDate, formatDateTime, monogram } from '@/lib/format';
import ArticleComposerDialog from './_components/ArticleComposerDialog/ArticleComposerDialog';
import styles from './AdminBlogPage.module.css';

function coverOf(article: ArticleDTO) {
  const first = article.medias?.[0];
  if (!first) return { kind: 'none' as const };
  const type = first.type || '';
  if (type.startsWith('image/')) return { kind: 'image' as const, url: getFullImageUrl(first.url) };
  if (type.startsWith('video/')) return { kind: 'video' as const, url: getFullImageUrl(first.url) };
  return { kind: 'file' as const };
}

export default function AdminBlogPage() {
  const toast = useToast();
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [readers, setReaders] = useState<{ article: ArticleDTO; views: ArticleViewDTO[] } | null>(null);
  const [articleToDelete, setArticleToDelete] = useState<ArticleDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchArticles = useCallback(async () => {
    try {
      setArticles(await getArticles());
    } catch {
      toast.error('Publications indisponibles');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const totalViews = useMemo(() => articles.reduce((sum, a) => sum + (a.vuesCount ?? 0), 0), [articles]);

  const handlePublish = async (titre: string, contenu: string, files: File[]) => {
    setPublishing(true);
    try {
      await createArticle(titre, contenu, files);
      toast.success('Publication en ligne', titre);
      setComposerOpen(false);
      fetchArticles();
    } catch {
      toast.error('Publication impossible', 'Vérifiez la taille des pièces jointes puis réessayez.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async () => {
    if (!articleToDelete) return;
    setDeleting(true);
    try {
      await deleteArticle(articleToDelete.id);
      toast.success('Publication supprimée', articleToDelete.titre);
      setArticleToDelete(null);
      fetchArticles();
    } catch {
      toast.error('Suppression impossible');
    } finally {
      setDeleting(false);
    }
  };

  const openReaders = async (article: ArticleDTO) => {
    try {
      setReaders({ article, views: await getArticleViews(article.id) });
    } catch {
      toast.error('Statistiques indisponibles');
    }
  };

  return (
    <PageFrame>
      <PageHeader eyebrow="Communication" title="Actualités & blog" subtitle="Publiez des annonces avec images, vidéos et documents pour tout le réseau.">
        <LuxeButton icon="plus" size="lg" onClick={() => setComposerOpen(true)}>
          Nouvelle publication
        </LuxeButton>
      </PageHeader>

      <div className={styles.kpiGrid}>
        <TiltHoverCard delayIndex={1}>
          <FoilRibbonCard label="Publications" value={String(articles.length)} icon={<LuxeIcon name="file" />} footnote="En ligne actuellement" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={2}>
          <EngravedMedallionCard label="Lectures cumulées" value={totalViews.toLocaleString('fr-FR')} icon={<LuxeIcon name="eye" />} tone="emerald" footnote="Tous partenaires" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={3}>
          <TicketStubCard
            label="Moyenne par article"
            value={articles.length ? (totalViews / articles.length).toFixed(1) : '0'}
            icon={<LuxeIcon name="sparkle" />}
            tone="ink"
            footnote="Lectures / publication"
          />
        </TiltHoverCard>
      </div>

      {loading ? (
        <div className={styles.articleGrid} aria-busy="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className={styles.articleSkeleton} />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className={styles.emptyPanel}>
          <EmptyState
            icon="edit"
            title="Aucune publication"
            hint="Partagez une première actualité avec vos partenaires."
            action={<LuxeButton icon="plus" onClick={() => setComposerOpen(true)}>Rédiger</LuxeButton>}
          />
        </div>
      ) : (
        <div className={styles.articleGrid}>
          {articles.map((article, index) => (
            <TiltHoverCard key={article.id} delayIndex={index + 1} maxTilt={4}>
              <ArticleAdminCard
                title={article.titre}
                date={formatDate(article.dateCreation, { day: 'numeric', month: 'long', year: 'numeric' })}
                views={article.vuesCount ?? 0}
                mediaCount={article.medias?.length ?? 0}
                cover={coverOf(article)}
                onShowViews={() => openReaders(article)}
                onDelete={() => setArticleToDelete(article)}
              />
            </TiltHoverCard>
          ))}
        </div>
      )}

      <ArticleComposerDialog open={composerOpen} publishing={publishing} onClose={() => setComposerOpen(false)} onPublish={handlePublish} />

      <LuxeDialog
        open={readers !== null}
        onClose={() => setReaders(null)}
        icon="eye"
        eyebrow="Statistiques de lecture"
        title={readers?.article.titre ?? ''}
        description={`${readers?.views.length ?? 0} lecture(s) enregistrée(s)`}
        footer={<LuxeButton variant="outline" onClick={() => setReaders(null)}>Fermer</LuxeButton>}
      >
        {readers && readers.views.length === 0 ? (
          <EmptyState compact icon="eye" title="Pas encore de lecture" hint="Les lectures apparaîtront ici dès l'ouverture de l'article." />
        ) : (
          <ul className={styles.readerList}>
            {readers?.views.map((view, index) => (
              <li key={`${view.partenaireNom}-${index}`} className={styles.readerItem}>
                <span className={styles.readerMonogram}>{monogram(view.partenaireNom)}</span>
                <strong>{view.partenaireNom}</strong>
                <span className={styles.readerDate}>{formatDateTime(view.dateVue)}</span>
              </li>
            ))}
          </ul>
        )}
      </LuxeDialog>

      <ConfirmDialog
        open={articleToDelete !== null}
        tone="ruby"
        icon="trash"
        title="Supprimer cette publication ?"
        message={
          <>
            « <strong>{articleToDelete?.titre}</strong> » et tous ses médias seront supprimés définitivement.
          </>
        }
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setArticleToDelete(null)}
      />
    </PageFrame>
  );
}
