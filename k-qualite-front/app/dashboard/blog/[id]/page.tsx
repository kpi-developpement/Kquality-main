'use client';

import { use, useEffect, useState } from 'react';
import { getArticleById, getFullImageUrl, recordArticleView } from '@/services/apiService';
import type { ArticleDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import { formatDate } from '@/lib/format';
import ArticleGallery from './_components/ArticleGallery/ArticleGallery';
import AttachmentTile from './_components/AttachmentTile/AttachmentTile';
import styles from './ArticleReaderPage.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
}

/** Lecture éditoriale d'une publication : en-tête serif, lettrine, galerie, vidéos et pièces jointes. */
export default function ArticleReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [article, setArticle] = useState<ArticleDTO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getArticleById(Number(id));
        if (cancelled) return;
        setArticle(data);
        recordArticleView(Number(id)).catch(() => undefined);
      } catch {
        if (!cancelled) setArticle(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <PageFrame width="reading">
        <div className={styles.readerSkeleton} aria-busy="true">
          <span className={styles.skeletonLineShort} />
          <span className={styles.skeletonTitle} />
          <span className={styles.skeletonLine} />
          <span className={styles.skeletonLine} />
        </div>
      </PageFrame>
    );
  }

  if (!article) {
    return (
      <PageFrame width="reading">
        <div className={styles.missingPanel}>
          <EmptyState icon="file" title="Publication introuvable" hint="Elle a peut-être été retirée par l'administration." action={<LuxeButton href="/dashboard" icon="arrowLeft">Retour au tableau de bord</LuxeButton>} />
        </div>
      </PageFrame>
    );
  }

  const medias = article.medias ?? [];
  const images = medias.filter((m) => m.type.startsWith('image/'));
  const videos = medias.filter((m) => m.type.startsWith('video/'));
  const documents = medias.filter((m) => !m.type.startsWith('image/') && !m.type.startsWith('video/'));

  return (
    <PageFrame width="reading">
      <LuxeButton href="/dashboard" variant="quiet" icon="arrowLeft" className={styles.backLink}>
        Retour au tableau de bord
      </LuxeButton>

      <article className={styles.articleSheet}>
        <header className={styles.articleMasthead}>
          <p className={styles.mastheadEyebrow}>
            <span className={styles.eyebrowRule} aria-hidden="true" />
            Actualité Kyntus
          </p>
          <h1 className={styles.articleTitle}>{article.titre}</h1>
          <div className={styles.articleMeta}>
            <span><LuxeIcon name="calendar" size={14} /> {formatDate(article.dateCreation, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span><LuxeIcon name="clock" size={14} /> {readingMinutes(article.contenu)} min de lecture</span>
            {medias.length > 0 && <span><LuxeIcon name="layers" size={14} /> {medias.length} média{medias.length > 1 ? 's' : ''}</span>}
          </div>
        </header>

        <div className={styles.articleBody}>{article.contenu}</div>

        {images.length > 0 && <ArticleGallery images={images} title={article.titre} />}

        {videos.map((vid) => (
          <figure key={vid.id} className={styles.videoFrame}>
            <video controls preload="metadata" className={styles.videoPlayer}>
              <source src={getFullImageUrl(vid.url)} type={vid.type} />
            </video>
          </figure>
        ))}

        {documents.length > 0 && (
          <section className={styles.attachmentsSection}>
            <h2 className={styles.sectionTitle}><LivingText text="Pièces jointes" /></h2>
            <div className={styles.attachmentsGrid}>
              {documents.map((doc, idx) => (
                <AttachmentTile key={doc.id} media={doc} index={idx + 1} />
              ))}
            </div>
          </section>
        )}
      </article>
    </PageFrame>
  );
}
