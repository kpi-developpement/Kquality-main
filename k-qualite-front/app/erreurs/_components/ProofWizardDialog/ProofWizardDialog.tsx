'use client';

import { useEffect, useState } from 'react';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import DropzoneField from '@/components/ui/DropzoneField/DropzoneField';
import FactSheetCard from '@/components/cards/FactSheetCard/FactSheetCard';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import { formatPenalty } from '@/lib/format';
import type { ContestQueueItem } from '../../_lib/erreursExcel';
import styles from './ProofWizardDialog.module.css';

interface ProofWizardDialogProps {
  open: boolean;
  items: ContestQueueItem[]; // uniquement les dossiers qui exigent une preuve
  onCancel: () => void;
  onComplete: (photos: Map<number, File>) => void;
}

/** Assistant pas à pas : une preuve photo par dossier marqué "X" dans le fichier importé. */
export default function ProofWizardDialog({ open, items, onCancel, onComplete }: ProofWizardDialogProps) {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<Map<number, File>>(new Map());

  useEffect(() => {
    if (open) {
      setStep(0);
      setPhotos(new Map());
    }
  }, [open]);

  const current = items[step];
  if (!current) return null;
  const isLast = step === items.length - 1;
  const currentPhoto = photos.get(current.erreurId) ?? null;

  const setCurrentPhoto = (file: File | null) =>
    setPhotos((map) => {
      const next = new Map(map);
      if (file) next.set(current.erreurId, file);
      else next.delete(current.erreurId);
      return next;
    });

  return (
    <LuxeDialog
      open={open}
      onClose={onCancel}
      size="lg"
      icon="image"
      eyebrow={`Preuve ${step + 1} sur ${items.length}`}
      title="Preuve photographique requise"
      description="Vous avez indiqué « X » dans la colonne Preuve photo pour ce dossier."
      footer={
        <>
          <LuxeButton variant="outline" icon="chevronLeft" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
            Précédent
          </LuxeButton>
          <LuxeButton iconRight={isLast ? 'send' : 'arrowRight'} disabled={!currentPhoto} onClick={() => (isLast ? onComplete(photos) : setStep((s) => s + 1))}>
            {isLast ? 'Terminer et soumettre' : 'Dossier suivant'}
          </LuxeButton>
        </>
      }
    >
      <ol className={styles.stepRail} aria-hidden="true">
        {items.map((item, index) => (
          <li key={item.erreurId} className={`${styles.stepDot} ${index < step ? styles.isDone : ''} ${index === step ? styles.isCurrent : ''}`} />
        ))}
      </ol>
      <div className={styles.wizardGrid}>
        <FactSheetCard
          title="Dossier"
          icon="folder"
          items={[
            { label: 'EPS', value: current.eps, emphasis: 'gold' },
            { label: 'Catégorie', value: current.categorie },
            { label: 'Impact', value: formatPenalty(current.impact), emphasis: 'ruby' },
          ]}
        />
        <DropzoneField file={currentPhoto} onFileChange={setCurrentPhoto} onInvalidFile={() => toast.error('Format refusé', 'Choisissez une image JPG ou PNG.')} />
      </div>
    </LuxeDialog>
  );
}
