import PasswordVaultForm from './_components/PasswordVaultForm/PasswordVaultForm';
import styles from './ForcePasswordPage.module.css';

/** Première connexion : le partenaire remplace son mot de passe par défaut. */
export default function ForcePasswordChangePage() {
  return (
    <div className={styles.vaultStage}>
      <div className={styles.vaultHalo} aria-hidden="true" />
      <PasswordVaultForm />
    </div>
  );
}
