import LoginBrandPanel from './_components/LoginBrandPanel/LoginBrandPanel';
import VaultLoginForm from './_components/VaultLoginForm/VaultLoginForm';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  return (
    <div className={styles.loginStage}>
      <LoginBrandPanel />
      <section className={styles.formSide}>
        <VaultLoginForm />
        <p className={styles.legalNote}>© {new Date().getFullYear()} Kyntus · K-Qualité</p>
      </section>
    </div>
  );
}
