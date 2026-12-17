import styles from './RollingValue.module.css';

interface RollingValueProps {
  value: string;
  className?: string;
}

/**
 * Chiffre « compteur mécanique » en CSS pur : chaque caractère monte depuis sa fente,
 * en cascade. Rejoue l'animation quand la valeur change (clé = valeur).
 */
export default function RollingValue({ value, className }: RollingValueProps) {
  return (
    <span key={value} className={`${styles.rollingValue} ${className ?? ''}`} aria-label={value} role="text">
      {Array.from(value).map((char, index) => (
        <span key={index} className={styles.rollSlot} aria-hidden="true">
          <span className={styles.rollChar} style={{ '--roll-i': index } as React.CSSProperties}>
            {char === ' ' ? '\u00a0' : char}
          </span>
        </span>
      ))}
    </span>
  );
}
