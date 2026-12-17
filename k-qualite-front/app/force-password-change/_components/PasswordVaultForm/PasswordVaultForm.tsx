'use client';

import { useState } from 'react';
import { changePassword } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeField from '@/components/ui/LuxeField/LuxeField';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';
import styles from './PasswordVaultForm.module.css';

const RULES = [
  { key: 'length', label: '8 caractères minimum', test: (v: string) => v.length >= 8 },
  { key: 'mixed', label: 'Majuscules et minuscules', test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { key: 'digit', label: 'Au moins un chiffre', test: (v: string) => /\d/.test(v) },
  { key: 'symbol', label: 'Au moins un symbole', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

const STRENGTH_LABELS = ['Trop faible', 'Faible', 'Correct', 'Solide', 'Excellent'];

/** Coffre de changement de mot de passe : jauge de robustesse et validation inchangée (8 caractères, confirmation). */
export default function PasswordVaultForm() {
  const { completePasswordChange } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const passed = RULES.map((r) => r.test(newPassword));
  const score = newPassword ? passed.filter(Boolean).length : 0;
  const confirmMismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setLoading(true);
    try {
      await changePassword(oldPassword, newPassword);
      completePasswordChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La mise à jour a échoué. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  const inputType = revealed ? 'text' : 'password';

  return (
    <form className={styles.passwordVault} onSubmit={handleSubmit}>
      <div className={styles.vaultSeal} aria-hidden="true">
        <span className={styles.sealRing} />
        <LuxeIcon name="key" size={26} />
      </div>

      <p className={styles.vaultEyebrow}>Première connexion</p>
      <h1 className={styles.vaultTitle}>Sécurisez votre compte</h1>
      <p className={styles.vaultLead}>
        Remplacez le mot de passe par défaut avant d&apos;accéder à votre espace K-Qualité.
      </p>

      {error && (
        <p className={fieldStyles.formError} role="alert">
          <LuxeIcon name="warning" size={16} /> {error}
        </p>
      )}

      <LuxeField label="Mot de passe actuel (par défaut)" required>
        <input className={fieldStyles.fieldInput} type={inputType} required autoComplete="current-password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
      </LuxeField>

      <LuxeField label="Nouveau mot de passe" required>
        <input className={fieldStyles.fieldInput} type={inputType} required autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      </LuxeField>

      <div className={styles.strengthMeter} data-score={score} aria-live="polite">
        <div className={styles.strengthTrack}>
          {RULES.map((r, i) => (
            <span key={r.key} className={styles.strengthSegment} data-on={i < score} />
          ))}
        </div>
        <span className={styles.strengthLabel}>{newPassword ? STRENGTH_LABELS[score] : 'Robustesse'}</span>
      </div>

      <ul className={styles.ruleList}>
        {RULES.map((r, i) => (
          <li key={r.key} className={styles.ruleItem} data-ok={passed[i]}>
            <LuxeIcon name={passed[i] ? 'checkCircle' : 'close'} size={14} />
            {r.label}
          </li>
        ))}
      </ul>

      <LuxeField label="Confirmer le nouveau mot de passe" required hint={confirmMismatch ? 'Les deux saisies diffèrent.' : undefined}>
        <input className={fieldStyles.fieldInput} type={inputType} required autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} aria-invalid={confirmMismatch} />
      </LuxeField>

      <label className={styles.revealToggle}>
        <input type="checkbox" checked={revealed} onChange={(e) => setRevealed(e.target.checked)} />
        Afficher les mots de passe
      </label>

      <LuxeButton type="submit" size="lg" block icon="checkShield" loading={loading}>
        Enregistrer et continuer
      </LuxeButton>
    </form>
  );
}
