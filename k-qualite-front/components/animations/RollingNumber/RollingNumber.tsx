import styles from './RollingNumber.module.css';

interface RollingNumberProps {
  value: string;
  className?: string;
}

const REEL_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Compteur mécanique (odomètre) en CSS pur : chaque chiffre est un rouleau 0→9
 * qui tourne jusqu'à sa position. Les clés partent de la droite pour que les
 * rouleaux existants glissent vers leur nouvelle valeur quand le filtre change.
 * Chiffres tabulaires : la largeur ne tremble jamais. Au survol d'une carte ou d'une
 * ligne, les rouleaux refont un tour complet jusqu'à leur valeur.
 */
export default function RollingNumber({ value, className }: RollingNumberProps) {
  const chars = Array.from(value);
  return (
    <span className={`${styles.rollingNumber} ${className ?? ''}`} aria-label={value} role="text">
      {chars.map((char, index) => {
        const fromRight = chars.length - 1 - index;
        const digit = char >= '0' && char <= '9' ? Number(char) : -1;
        if (digit < 0) {
          return (
            <span key={`glyph-${fromRight}-${char}`} className={styles.staticGlyph} aria-hidden="true">
              {char === ' ' ? '\u00a0' : char}
            </span>
          );
        }
        return (
          <span key={`reel-${fromRight}`} className={styles.reelSlot} aria-hidden="true">
            <span className={styles.reelSpinner} style={{ '--digit': digit, '--reel-i': fromRight } as React.CSSProperties}>
              <span className={styles.digitReel}>
                {REEL_DIGITS.map((d) => (
                  <span key={d} className={styles.reelDigit}>{d}</span>
                ))}
              </span>
            </span>
            <span className={styles.reelSizer}>0</span>
          </span>
        );
      })}
    </span>
  );
}
