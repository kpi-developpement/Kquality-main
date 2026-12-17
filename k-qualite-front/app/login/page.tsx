import LoginBrandPanel from './_components/LoginBrandPanel/LoginBrandPanel';
import LoginForm from './_components/LoginForm/LoginForm';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  return (
    <div className={styles.loginStage}>
      <LoginBrandPanel />
      <section className={styles.formSide}>
        <LoginForm />
        <p className={styles.legalNote}>© {new Date().getFullYear()} Kyntus · K-Qualité</p>
      </section>
    </div>
  );
}
