'use client';

import { useEffect, useState } from 'react';
import type { PartenaireDTO, UtilisateurDTO } from '@/types/api';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeField from '@/components/ui/LuxeField/LuxeField';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';

export const AVAILABLE_PERMISSIONS = [
  'READ_GLOBAL_KPI',
  'MANAGE_USERS',
  'MANAGE_ROLES',
  'READ_DASHBOARD',
  'READ_ERREURS',
  'CREATE_CONTESTATION',
  'READ_CONTESTATIONS',
  'TRAITER_CONTESTATION',
];

export const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin · contrôle total' },
  { value: 'PILOTE', label: 'Pilote · validation qualité' },
  { value: 'PARTENAIRE', label: 'Partenaire · client externe' },
  { value: 'AGENT_KYNTUS', label: 'Agent Kyntus · consultation' },
];

const EMPTY_USER: UtilisateurDTO = { email: '', motDePasse: '', role: 'AGENT_KYNTUS', actif: true, partenaireId: null, permissions: [] };

interface UserAccessDialogProps {
  open: boolean;
  user: UtilisateurDTO | null; // null = création
  partenaires: PartenaireDTO[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (data: UtilisateurDTO) => void;
}

/** Formulaire de création / modification d'un accès (rôle, affiliation, matrice de permissions). */
export default function UserAccessDialog({ open, user, partenaires, saving, onClose, onSubmit }: UserAccessDialogProps) {
  const [form, setForm] = useState<UtilisateurDTO>(EMPTY_USER);
  const isEdit = Boolean(user?.id);

  useEffect(() => {
    if (open) setForm(user ? { ...user, motDePasse: '' } : EMPTY_USER);
  }, [open, user]);

  const togglePermission = (perm: string) =>
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm) ? prev.permissions.filter((p) => p !== perm) : [...prev.permissions, perm],
    }));

  return (
    <LuxeDialog
      open={open}
      onClose={onClose}
      dismissible={!saving}
      size="lg"
      icon="key"
      eyebrow="Gestion des accès"
      title={isEdit ? "Modifier l'accès" : 'Nouvel accès'}
      description={isEdit ? form.email : 'Créez un compte et attribuez son rôle et ses permissions.'}
      footer={
        <>
          <LuxeButton variant="outline" onClick={onClose} disabled={saving}>Annuler</LuxeButton>
          <LuxeButton type="submit" form="user-access-form" loading={saving} icon={isEdit ? 'check' : 'plus'}>
            {isEdit ? 'Enregistrer' : "Créer l'accès"}
          </LuxeButton>
        </>
      }
    >
      <form
        id="user-access-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(form);
        }}
      >
        <div className={fieldStyles.fieldRow}>
          <LuxeField label="Email professionnel" required>
            <input
              className={fieldStyles.fieldInput}
              type="email"
              required
              autoComplete="off"
              placeholder="nom@entreprise.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </LuxeField>
          <LuxeField label="Mot de passe" required={!isEdit} hint={isEdit ? "Laisser vide pour conserver l'actuel." : undefined}>
            <input
              className={fieldStyles.fieldInput}
              type="password"
              autoComplete="new-password"
              required={!isEdit}
              value={form.motDePasse ?? ''}
              onChange={(e) => setForm({ ...form, motDePasse: e.target.value })}
            />
          </LuxeField>
        </div>

        <div className={fieldStyles.fieldRow}>
          <LuxeField label="Rôle">
            <select className={fieldStyles.fieldSelect} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLE_OPTIONS.map((role) => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </select>
          </LuxeField>
          <LuxeField label="État du compte">
            <select
              className={fieldStyles.fieldSelect}
              value={form.actif ? 'true' : 'false'}
              onChange={(e) => setForm({ ...form, actif: e.target.value === 'true' })}
            >
              <option value="true">Actif · accès autorisé</option>
              <option value="false">Désactivé · accès bloqué</option>
            </select>
          </LuxeField>
        </div>

        {form.role === 'PARTENAIRE' && (
          <LuxeField label="Entreprise partenaire" required>
            <select
              className={fieldStyles.fieldSelect}
              required
              value={form.partenaireId ?? ''}
              onChange={(e) => setForm({ ...form, partenaireId: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Choisir une entreprise…</option>
              {partenaires.map((p) => (
                <option key={p.id} value={p.id}>{p.nomEntreprise}</option>
              ))}
            </select>
          </LuxeField>
        )}

        <LuxeField as="div" label="Permissions">
          <div className={fieldStyles.checkChipGrid}>
            {AVAILABLE_PERMISSIONS.map((perm) => (
              <label key={perm} className={fieldStyles.checkChip}>
                <input type="checkbox" checked={form.permissions.includes(perm)} onChange={() => togglePermission(perm)} />
                {perm.replace(/_/g, ' ').toLowerCase()}
              </label>
            ))}
          </div>
        </LuxeField>
      </form>
    </LuxeDialog>
  );
}
