import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './ArticleAdminCard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

interface ArticleAdminCardProps {
  title: string;
  date: string;
  views: number;
  mediaCount: number;
  cover: { kind: 'image' | 'video' | 'file' | 'none'; url?: string };
  onShowViews: () => void;
  onDelete: () => void;
}

/** Carte de publication (admin) : couverture, date, titre, compteur de lectures et actions. */
export default function ArticleAdminCard({ title, date, views, mediaCount, cover, onShowViews, onDelete }: ArticleAdminCardProps) {
  return (
    <article className={styles.articleAdminCard}>
      <div className={styles.coverFrame}>
        {cover.kind === 'image' && cover.url ? (
          // eslint-disable-next-line @next/next/no-img-element -- médias servis par le backend (domaine variable)
          <img src={cover.url} alt="" className={styles.coverImage} loading="lazy" />
        ) : cover.kind === 'video' && cover.url ? (
          <video src={cover.url} className={styles.coverImage} muted preload="metadata" />
        ) : (
          <span className={styles.coverPlaceholder}>
            <LuxeIcon name={cover.kind === 'file' ? 'file' : 'sparkle'} size={30} />
          </span>
        )}
        {mediaCount > 1 && <span className={styles.mediaCount}>+{mediaCount - 1} média{mediaCount > 2 ? 's' : ''}</span>}
        <button type="button" data-no-morph className={styles.deleteButton} onClick={onDelete} aria-label={`Supprimer « ${title} »`}>
          <LuxeIcon name="trash" size={15} />
        </button>
      </div>
      <div className={styles.articleBody}>
        <p className={styles.articleDate}>{date}</p>
        <h3 className={styles.articleTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h3>
        <div className={styles.articleFooter}>
          <span className={styles.viewsCount}>
            <LuxeIcon name="eye" size={15} /> {views} lecture{views > 1 ? 's' : ''}
          </span>
          <button type="button" data-no-morph className={styles.viewsButton} onClick={onShowViews}>
            Lecteurs <LuxeIcon name="arrowRight" size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
