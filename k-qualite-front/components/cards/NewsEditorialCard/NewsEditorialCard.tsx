import Image from 'next/image';
import Link from 'next/link';
import styles from './NewsEditorialCard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

interface NewsEditorialCardProps {
  href: string;
  title: string;
  date: string;
  mediaUrl?: string;
  mediaType?: string;
}

const MEDIA_ICONS = {
  video: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg>,
  doc: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><path d="M16 13H8M16 17H8" /></svg>,
};

/** Carte éditoriale (actualité) : visuel, date, titre serif, lien de lecture. */
export default function NewsEditorialCard({ href, title, date, mediaUrl, mediaType = '' }: NewsEditorialCardProps) {
  const isImage = Boolean(mediaUrl) && mediaType.startsWith('image/');

  return (
    <Link href={href} className={styles.newsEditorialCard}>
      <div className={styles.mediaFrame}>
        {isImage ? (
          <Image src={mediaUrl as string} alt="" fill sizes="(max-width: 1400px) 33vw, 420px" className={styles.mediaImage} unoptimized />
        ) : (
          <div className={styles.mediaMonogram}>
            {mediaType.startsWith('video/') ? MEDIA_ICONS.video : mediaUrl ? MEDIA_ICONS.doc : <span>K</span>}
          </div>
        )}
      </div>
      <div className={styles.newsBody}>
        <time className={styles.newsDate}>{date}</time>
        <h3 className={styles.newsTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h3>
        <span className={styles.readLink}>
          Lire l’article
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </div>
    </Link>
  );
}
