'use client';

import { useState } from 'react';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';
import { EXPORT_COLUMNS, type ExportColumnId } from '../../_lib/erreursExcel';

interface ExportColumnsDialogProps {
  open: boolean;
  rowCount: number;
  onClose: () => void;
  onExport: (columns: ExportColumnId[]) => void;
}

/** Choix des colonnes du fichier d'analyse à remplir. */
export default function ExportColumnsDialog({ open, rowCount, onClose, onExport }: ExportColumnsDialogProps) {
  const [columns, setColumns] = useState<ExportColumnId[]>(EXPORT_COLUMNS.map((c) => c.id));

  const toggle = (id: ExportColumnId) => setColumns((current) => (current.includes(id) ? current.filter((c) => c !== id) : [...current, id]));

  return (
    <LuxeDialog
      open={open}
      onClose={onClose}
      icon="download"
      eyebrow="Export d'analyse"
      title="Fichier Excel de réponse"
      description={
        <>
          {rowCount} dossier(s). Le fichier contient toujours <strong>Dossier (EPS)</strong> et trois colonnes à remplir :{' '}
          <strong>Décision</strong>, <strong>Analyse</strong> et <strong>Preuve photo (X)</strong>.
        </>
      }
      footer={
        <>
          <LuxeButton variant="outline" onClick={onClose}>Annuler</LuxeButton>
          <LuxeButton icon="download" onClick={() => onExport(columns)}>Générer le fichier</LuxeButton>
        </>
      }
    >
      <div className={fieldStyles.checkChipGrid}>
        {EXPORT_COLUMNS.map((column) => (
          <label key={column.id} className={fieldStyles.checkChip}>
            <input type="checkbox" checked={columns.includes(column.id)} onChange={() => toggle(column.id)} />
            {column.label}
          </label>
        ))}
      </div>
    </LuxeDialog>
  );
}
