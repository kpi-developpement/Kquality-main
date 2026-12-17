import type { MediaDTO } from '@/types/api';
import { getFullImageUrl } from '@/services/apiService';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './AttachmentTile.module.css';

function describe(type: string) {
  if (type.includes('pdf')) return { label: 'Document PDF', tone: 'ruby' };
  if (type.includes('spreadsheet') || type.includes('excel')) return { label: 'Classeur Excel', tone: 'emerald' };
  if (type.includes('word')) return { label: 'Document Word', tone: 'ink' };
  return { label: 'Fichier', tone: 'gold' };
}

/** Tuile de téléchargement d'une pièce jointe. */
export default function AttachmentTile({ media, index }: { media: MediaDTO; index: number }) {
  const { label, tone } = describe(media.type);
  return (
    <a href={getFullImageUrl(media.url)} download target="_blank" rel="noopener noreferrer" data-no-morph className={styles.attachmentTile} data-tone={tone}>
      <span className={styles.attachmentGlyph}>
        <LuxeIcon name={tone === 'emerald' ? 'table' : 'file'} size={22} />
      </span>
      <span className={styles.attachmentText}>
        <strong>Pièce jointe {index}</strong>
        <small>{label}</small>
      </span>
      <span className={styles.attachmentAction}>
        <LuxeIcon name="download" size={17} />
      </span>
    </a>
  );
}
