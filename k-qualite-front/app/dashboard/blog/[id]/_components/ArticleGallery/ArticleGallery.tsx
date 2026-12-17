'use client';

import { useState } from 'react';
import type { MediaDTO } from '@/types/api';
import { getFullImageUrl } from '@/services/apiService';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './ArticleGallery.module.css';

interface ArticleGalleryProps {
  images: MediaDTO[];
  title: string;
}

/** Galerie en mosaïque ; un clic ouvre l'image en visionneuse avec navigation. */
export default function ArticleGallery({ images, title }: ArticleGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex === null ? null : images[openIndex];
  const step = (delta: number) => setOpenIndex((i) => (i === null ? i : (i + delta + images.length) % images.length));

  return (
    <>
      <div className={styles.galleryMosaic} data-count={Math.min(images.length, 3)}>
        {images.map((img, idx) => (
          <button key={img.id} type="button" data-no-morph className={styles.galleryTile} onClick={() => setOpenIndex(idx)} aria-label={`Agrandir l'image ${idx + 1}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- image servie par le backend */}
            <img src={getFullImageUrl(img.url)} alt={`${title}, image ${idx + 1}`} loading="lazy" className={styles.galleryImage} />
            <span className={styles.tileZoom}><LuxeIcon name="eye" size={16} /></span>
          </button>
        ))}
      </div>

      <LuxeDialog open={current !== null} onClose={() => setOpenIndex(null)} title={title} eyebrow={openIndex !== null ? `Image ${openIndex + 1} / ${images.length}` : undefined} size="lg">
        {current && (
          <div className={styles.viewerStage}>
            {/* eslint-disable-next-line @next/next/no-img-element -- image servie par le backend */}
            <img src={getFullImageUrl(current.url)} alt={title} className={styles.viewerImage} />
            {images.length > 1 && (
              <>
                <button type="button" data-no-morph className={`${styles.viewerNav} ${styles.viewerPrev}`} onClick={() => step(-1)} aria-label="Image précédente">
                  <LuxeIcon name="chevronLeft" size={20} />
                </button>
                <button type="button" data-no-morph className={`${styles.viewerNav} ${styles.viewerNext}`} onClick={() => step(1)} aria-label="Image suivante">
                  <LuxeIcon name="chevronRight" size={20} />
                </button>
              </>
            )}
          </div>
        )}
      </LuxeDialog>
    </>
  );
}
