import styles from './LoginBrandPanel.module.css';

const FEATURES = [
  {
    title: 'Suivi des anomalies',
    text: 'Chaque contrôle qualité, tracé et consultable en temps réel.',
    icon: <path d="M12 22c5.5 0 10-4.5 10-10S17.5 2 12 2 2 6.5 2 12s4.5 10 10 10zM12 8v4M12 16h.01" />,
  },
  {
    title: 'Contestations transparentes',
    text: 'Déposez et suivez vos contestations jusqu’à leur traitement.',
    icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" />,
  },
  {
    title: 'Indicateurs CQ',
    text: 'Vos KPI et pénalités consolidés dans un seul tableau de bord.',
    icon: <path d="M3 3v18h18M7 15l4-4 3 3 5-6" />,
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
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {f.icon}
                </svg>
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
