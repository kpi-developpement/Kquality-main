'use client';

import { useEffect, useRef, useState } from 'react';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeField from '@/components/ui/LuxeField/LuxeField';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';
import styles from './ArticleComposerDialog.module.css';

interface ArticleComposerDialogProps {
  open: boolean;
  publishing: boolean;
  onClose: () => void;
  onPublish: (titre: string, contenu: string, files: File[]) => void;
}

const sizeLabel = (bytes: number) => (bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1000))} Ko`);

/** Rédaction d'une publication : titre, contenu, pièces jointes multiples (glisser-déposer). */
export default function ArticleComposerDialog({ open, publishing, onClose, onPublish }: ArticleComposerDialogProps) {
  const [titre, setTitre] = useState('');
  const [contenu, setContenu] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTitre('');
      setContenu('');
      setFiles([]);
    }
  }, [open]);

  const addFiles = (list: FileList | null) => {
    if (list) setFiles((current) => [...current, ...Array.from(list)]);
  };

  return (
    <LuxeDialog
      open={open}
      onClose={onClose}
      dismissible={!publishing}
      size="lg"
      icon="edit"
      eyebrow="Communication"
      title="Nouvelle publication"
      description="Images, vidéos et documents sont joints à l'article et visibles par tous les partenaires."
      footer={
        <>
          <LuxeButton variant="outline" onClick={onClose} disabled={publishing}>Annuler</LuxeButton>
          <LuxeButton type="submit" form="article-composer-form" icon="send" loading={publishing}>Publier</LuxeButton>
        </>
      }
    >
      <form
        id="article-composer-form"
        onSubmit={(e) => {
          e.preventDefault();
          onPublish(titre, contenu, files);
        }}
      >
        <LuxeField label="Titre" required>
          <input className={fieldStyles.fieldInput} required value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Ex. Nouvelle grille de contrôle 2027" />
        </LuxeField>
        <LuxeField label="Contenu" required>
          <textarea className={fieldStyles.fieldTextarea} required rows={7} value={contenu} onChange={(e) => setContenu(e.target.value)} />
        </LuxeField>
        <LuxeField as="div" label="Pièces jointes">
          <div
            role="button"
            tabIndex={0}
            className={`${styles.attachmentZone} ${isDragging ? styles.isDragging : ''}`}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFiles(e.dataTransfer.files);
            }}
          >
            <LuxeIcon name="upload" size={20} />
            <span>Déposez des fichiers ou <strong>parcourez</strong></span>
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
          {files.length > 0 && (
            <ul className={styles.attachmentList}>
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`} className={styles.attachmentItem}>
                  <LuxeIcon name={file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'file'} size={15} />
                  <span className={styles.attachmentName}>{file.name}</span>
                  <span className={styles.attachmentSize}>{sizeLabel(file.size)}</span>
                  <button
                    type="button"
                    data-no-morph
                    className={styles.attachmentRemove}
                    onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                    aria-label={`Retirer ${file.name}`}
                  >
                    <LuxeIcon name="close" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </LuxeField>
      </form>
    </LuxeDialog>
  );
}
