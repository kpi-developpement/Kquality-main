'use client';

import { useEffect, useState } from 'react';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';
import type { LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'gold' | 'ruby' | 'emerald';
  icon?: LuxeIconName;
  busy?: boolean;
  /** Si défini, demande un commentaire avant de confirmer. */
  commentLabel?: string;
  commentRequired?: boolean;
  onConfirm: (comment: string) => void;
  onCancel: () => void;
}

/** Confirmation explicite (remplace window.confirm / window.prompt). */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Annuler',
  tone = 'gold',
  icon = 'warning',
  busy = false,
  commentLabel,
  commentRequired = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (open) setComment('');
  }, [open]);

  const blocked = busy || (commentRequired && !comment.trim());
  const variant = tone === 'ruby' ? 'danger' : tone === 'emerald' ? 'success' : 'gold';

  return (
    <LuxeDialog
      open={open}
      onClose={onCancel}
      title={title}
      icon={icon}
      tone={tone}
      size="sm"
      dismissible={!busy}
      description={message}
      footer={
        <>
          <LuxeButton variant="outline" onClick={onCancel} disabled={busy}>{cancelLabel}</LuxeButton>
          <LuxeButton variant={variant} loading={busy} disabled={blocked} onClick={() => onConfirm(comment.trim())}>
            {confirmLabel}
          </LuxeButton>
        </>
      }
    >
      {commentLabel && (
        <label className={fieldStyles.luxeField}>
          <span className={fieldStyles.fieldLabel}>
            {commentLabel}
            {commentRequired && <span className={fieldStyles.requiredMark}> *</span>}
          </span>
          <textarea
            className={fieldStyles.fieldTextarea}
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </label>
      )}
    </LuxeDialog>
  );
}
