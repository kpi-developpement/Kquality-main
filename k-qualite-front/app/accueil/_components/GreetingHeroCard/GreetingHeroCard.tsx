import LivingText from '@/components/animations/LivingText/LivingText';
import LiveDialClock from '../LiveDialClock/LiveDialClock';
import styles from './GreetingHeroCard.module.css';

interface GreetingHeroCardProps {
  greeting: string;
  name: string;
  roleLabel: string;
  dateLabel: string;
  headline: string;
  children?: React.ReactNode; // chiffres clés
}

/**
 * Bannière d'accueil laquée bleu nuit : salutation éditoriale, rôle, date du jour,
 * chiffres clés et montre guillochée vivante. Composant serveur, seule la montre est client.
 */
export default function GreetingHeroCard({ greeting, name, roleLabel, dateLabel, headline, children }: GreetingHeroCardProps) {
  return (
    <section className={styles.greetingHeroCard}>
      <span className={styles.heroOrbit} aria-hidden="true" />
      <span className={styles.heroOrbitInner} aria-hidden="true" />
      <span className={styles.heroSheen} aria-hidden="true" />

      <div className={styles.heroCopy}>
        <p className={styles.heroMeta}>
          <span className={styles.roleSeal}>{roleLabel}</span>
          <span className={styles.metaDate}>{dateLabel}</span>
        </p>
        <h1 className={styles.heroTitle}>
          <LivingText text={`${greeting},`} delay={120} />
          <span className={styles.heroName}>
            <LivingText text={name} delay={320} glintOffset={1.5} />
          </span>
        </h1>
        <p className={styles.heroHeadline}>{headline}</p>
        {children && <div className={styles.heroFigures}>{children}</div>}
      </div>

      <div className={styles.heroWatch}>
        <LiveDialClock />
      </div>
    </section>
  );
}
