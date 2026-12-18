'use client';

import { ArrowRight, CircleAlert, Eye, EyeOff, KeyRound, Lock, LockOpen, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { login } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import styles from './VaultLoginForm.module.css';

const DIAL_TICKS = Array.from({ length: 48 }, (_, i) => i);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formulaire de connexion « coffre-fort » : un cadran de combinaison tourne à chaque
 * caractère saisi, deux crans (Identité, Clé) se remplissent, et le coffre s'ouvre
 * à la connexion. L'état reste local à cette feuille cliente.
 */
export default function VaultLoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const { loginUser } = useAuth();

  const emailReady = EMAIL_PATTERN.test(email);
  const keyReady = password.length >= 4;
  const unlocked = emailReady && keyReady;
  const dialTurn = email.length * 9 - password.length * 27;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      loginUser(data);
    } catch (err: any) {
      setError(err.message || 'Connexion impossible. Vérifiez vos identifiants puis réessayez.');
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const trackCaps = (e: React.KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState('CapsLock'));

  return (
    <div
      key={shakeKey}
      className={`${styles.vaultCard} ${shakeKey ? styles.vaultDenied : ''}`}
      data-unlocked={unlocked || undefined}
      data-busy={loading || undefined}
    >
      <span className={styles.frameInset} aria-hidden="true" />
      <span className={`${styles.cornerMark} ${styles.cornerTl}`} aria-hidden="true" />
      <span className={`${styles.cornerMark} ${styles.cornerTr}`} aria-hidden="true" />
      <span className={`${styles.cornerMark} ${styles.cornerBl}`} aria-hidden="true" />
      <span className={`${styles.cornerMark} ${styles.cornerBr}`} aria-hidden="true" />

      <div className={styles.dialStage} aria-hidden="true">
        <div className={styles.combinationDial} style={{ '--dial-turn': `${dialTurn}deg` } as React.CSSProperties}>
          <svg viewBox="0 0 120 120" className={styles.dialTicks}>
            {DIAL_TICKS.map((i) => (
              <line
                key={i}
                x1="60" y1="4" x2="60" y2={i % 4 === 0 ? 13 : 9}
                transform={`rotate(${i * 7.5} 60 60)`}
                className={i % 4 === 0 ? styles.tickMajor : styles.tickMinor}
              />
            ))}
          </svg>
        </div>
        <span className={styles.dialIndex} />
        <span className={styles.dialHub}>
          {unlocked ? <LockOpen strokeWidth={2} /> : <Lock strokeWidth={2} />}
        </span>
      </div>

      <header className={styles.vaultHeader}>
        <p className={styles.vaultEyebrow}>Espace sécurisé</p>
        <h1 className={styles.vaultTitle}>Bienvenue</h1>
        <p className={styles.vaultSubtitle}>Composez vos identifiants pour ouvrir votre espace K-Qualité.</p>
      </header>

      <ol className={styles.notchRail} aria-label="Progression de la connexion">
        <li className={styles.notchStep} data-done={emailReady || undefined}>
          <span className={styles.notchNumeral}>I</span>
          <span className={styles.notchLabel}>Identité</span>
        </li>
        <li className={styles.notchThread} aria-hidden="true">
          <span className={styles.notchThreadFill} style={{ transform: `scaleX(${unlocked ? 1 : emailReady ? 0.5 : 0})` }} />
        </li>
        <li className={styles.notchStep} data-done={keyReady || undefined}>
          <span className={styles.notchNumeral}>II</span>
          <span className={styles.notchLabel}>Clé d&apos;accès</span>
        </li>
      </ol>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <CircleAlert strokeWidth={2} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form className={styles.vaultForm} onSubmit={handleSubmit}>
        <div className={styles.engravedField} data-filled={email ? true : undefined}>
          <span className={styles.fieldMedallion} aria-hidden="true"><Mail strokeWidth={2} /></span>
          <div className={styles.fieldBody}>
            <label htmlFor="login-email" className={styles.floatLabel}>Email professionnel</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@entreprise.com"
              className={styles.engravedInput}
              data-no-morph
            />
          </div>
          <span className={styles.engraveLine} aria-hidden="true" />
        </div>

        <div className={styles.engravedField} data-filled={password ? true : undefined}>
          <span className={styles.fieldMedallion} aria-hidden="true"><KeyRound strokeWidth={2} /></span>
          <div className={styles.fieldBody}>
            <label htmlFor="login-password" className={styles.floatLabel}>Mot de passe</label>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={trackCaps}
              onKeyDown={trackCaps}
              placeholder="Votre clé d'accès"
              className={styles.engravedInput}
              data-no-morph
            />
          </div>
          <button
            type="button"
            className={styles.revealToggle}
            data-no-morph
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff strokeWidth={2} aria-hidden="true" /> : <Eye strokeWidth={2} aria-hidden="true" />}
          </button>
          <span className={styles.engraveLine} aria-hidden="true" />
        </div>

        {capsLock && <p className={styles.capsNotice} role="status">Majuscules activées</p>}

        <button type="submit" className={styles.ingotButton} disabled={loading} data-no-morph>
          <span className={styles.ingotSheen} aria-hidden="true" />
          {loading ? (
            <>
              <span className={styles.spinner} aria-hidden="true" />
              Ouverture du coffre…
            </>
          ) : (
            <>
              Ouvrir mon espace
              <ArrowRight className={styles.ingotArrow} strokeWidth={2.2} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <footer className={styles.vaultFooter}>
        <span className={styles.sealBadge}><ShieldCheck strokeWidth={2} aria-hidden="true" />Connexion chiffrée</span>
        <span className={styles.helpText}>Mot de passe oublié ? Contactez votre administrateur.</span>
      </footer>
    </div>
  );
}
