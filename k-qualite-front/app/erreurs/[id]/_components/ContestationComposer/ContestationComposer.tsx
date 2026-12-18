'use client';

import { useState } from 'react';
import { deposerContestation } from '@/services/apiService';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeField from '@/components/ui/LuxeField/LuxeField';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import DropzoneField from '@/components/ui/DropzoneField/DropzoneField';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';
import styles from './ContestationComposer.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

const MOTIFS = [
  { value: 'PREUVE_VALIDE', label: 'La preuve fournie est valide et conforme' },
  { value: 'HORS_PERIMETRE', label: "L'intervention est hors périmètre contractuel" },
  { value: 'ERREUR_SYSTEME', label: "Anomalie imputable au système d'information Kyntus" },
  { value: 'AUTRE', label: 'Autre raison technique (à détailler)' },
];

interface ContestationComposerProps {
  erreurId: number;
  deadlineLabel: string;
  onSuccess: () => void;
}

/** Dépôt de contestation : motif, argumentaire, pièce jointe image. */
export default function ContestationComposer({ erreurId, deadlineLabel, onSuccess }: ContestationComposerProps) {
  const toast = useToast();
  const [motif, setMotif] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await deposerContestation(erreurId, motif, commentaire, file);
      toast.success('Contestation transmise', "Le centre d'arbitrage a reçu votre dossier.");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "L'envoi a échoué. Réessayez.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className={styles.contestationComposer} onSubmit={handleSubmit}>
      <header className={styles.composerHeader}>
        <span className={styles.composerSeal}>
          <LuxeIcon name="shield" size={20} />
        </span>
        <div>
          <p className={styles.composerEyebrow}>Dépôt sécurisé</p>
          <h2 className={styles.composerTitle}><LivingText text="Contester cette erreur" /></h2>
        </div>
        <span className={styles.deadlineChip}>
          <LuxeIcon name="clock" size={14} /> Jusqu&apos;au {deadlineLabel}
        </span>
      </header>

      {error && (
        <p className={fieldStyles.formError} role="alert">
          <LuxeIcon name="warning" size={16} /> {error}
        </p>
      )}

      <div className={styles.composerGrid}>
        <div>
          <LuxeField label="Motif" required>
            <select className={fieldStyles.fieldSelect} required value={motif} onChange={(e) => setMotif(e.target.value)}>
              <option value="">Choisir un motif…</option>
              {MOTIFS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </LuxeField>
          <LuxeField label="Argumentaire technique" hint="Détaillez les éléments opérationnels qui prouvent la conformité de l'intervention.">
            <textarea className={fieldStyles.fieldTextarea} rows={6} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
          </LuxeField>
        </div>
        <LuxeField as="div" label="Pièce jointe (facultatif)">
          <DropzoneField file={file} onFileChange={setFile} onInvalidFile={() => toast.error('Format refusé', 'Choisissez une image JPG ou PNG.')} />
        </LuxeField>
      </div>

      <div className={styles.composerFooter}>
        <LuxeButton type="submit" size="lg" icon="send" loading={sending} disabled={!motif}>
          Transmettre au centre d&apos;arbitrage
        </LuxeButton>
      </div>
    </form>
  );
}
