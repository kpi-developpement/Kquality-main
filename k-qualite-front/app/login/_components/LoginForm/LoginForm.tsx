'use client';

import { ArrowRight, CircleAlert, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { login } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import styles from './LoginForm.module.css';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await login(email, password);
      loginUser(data); // Sauvegarde le token et redirige
    } catch (err: any) {
      setError(err.message || 'Connexion impossible. Vérifiez vos identifiants puis réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.formCard}>
      <span className={styles.cardGlow} aria-hidden="true" />

      <div className={styles.formHeader}>
        <span className={styles.formBadge}>
          <Lock strokeWidth={2} aria-hidden="true" />
        </span>
        <h1 className={styles.formTitle}>Bienvenue</h1>
        <p className={styles.formSubtitle}>Connectez-vous à votre espace K-Qualité</p>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <CircleAlert strokeWidth={2} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="login-email" className={styles.fieldLabel}>Email professionnel</label>
          <div className={styles.inputShell}>
            <Mail className={styles.inputIcon} strokeWidth={2} aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@entreprise.com"
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="login-password" className={styles.fieldLabel}>Mot de passe</label>
          <div className={styles.inputShell}>
            <KeyRound className={styles.inputIcon} strokeWidth={2} aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.input}
            />
            <button
              type="button"
              className={styles.revealToggle}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff strokeWidth={2} aria-hidden="true" />
              ) : (
                <Eye strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button type="submit" className={styles.submitButton} disabled={loading}>
          {loading ? (
            <>
              <span className={styles.spinner} aria-hidden="true" />
              Connexion en cours…
            </>
          ) : (
            <>
              Se connecter
              <ArrowRight strokeWidth={2.2} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className={styles.helpText}>Mot de passe oublié ? Contactez votre administrateur K-Qualité.</p>
    </div>
  );
}
