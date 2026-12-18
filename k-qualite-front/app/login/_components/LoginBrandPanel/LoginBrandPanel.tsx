import { ChartLine, CircleAlert, ShieldCheck } from 'lucide-react';
import styles from './LoginBrandPanel.module.css';

const FEATURES = [
  {
    title: 'Suivi des anomalies',
    text: 'Chaque contrôle qualité, tracé et consultable en temps réel.',
    Icon: CircleAlert,
  },
  {
    title: 'Contestations transparentes',
    text: 'Déposez et suivez vos contestations jusqu’à leur traitement.',
    Icon: ShieldCheck,
  },
  {
    title: 'Indicateurs CQ',
    text: 'Vos KPI et pénalités consolidés dans un seul tableau de bord.',
    Icon: ChartLine,
  },
];

/** Panneau de marque (Server Component, animations CSS uniquement). */
export default function LoginBrandPanel() {
  return (
    <aside className={styles.brandPanel}>
      <div className={styles.orbitRings} aria-hidden="true">
        <span className={styles.ringOuter} />
        <span className={styles.ringMiddle} />
        <span className={styles.ringInner} />
        <span className={styles.orbitDot} />
      </div>
      <div className={styles.sheenLayer} aria-hidden="true" />

      <header className={styles.brandHeader}>
        <span className={styles.brandMark}>K</span>
        <span className={styles.brandName}>K-Qualité</span>
      </header>

      <div className={styles.brandBody}>
        <p className={styles.eyebrow}>Portail Partenaires</p>
        <h2 className={styles.headline}>
          La qualité,<br />
          <span className={styles.headlineAccent}>en toute transparence.</span>
        </h2>

        <ul className={styles.featureList}>
          {FEATURES.map((f, i) => (
            <li key={f.title} className={styles.featureItem} style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
              <span className={styles.featureIcon}>
                <f.Icon strokeWidth={2} aria-hidden="true" />
              </span>
              <span>
                <strong className={styles.featureTitle}>{f.title}</strong>
                <span className={styles.featureText}>{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <footer className={styles.brandFooter}>
        <span className={styles.secureDot} />
        Connexion chiffrée · Accès réservé aux partenaires
      </footer>
    </aside>
  );
}
