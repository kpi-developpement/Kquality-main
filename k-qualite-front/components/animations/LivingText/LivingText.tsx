import styles from './LivingText.module.css';

interface LivingTextProps {
  text: string;
  /** Délai initial (ms) avant le premier mot. */
  delay?: number;
  /** Décalage (s) du reflet en boucle, pour que les titres d'une page ne brillent pas ensemble. */
  glintOffset?: number;
}

/**
 * Titre « vivant » (Server Component, CSS pur) :
 * - entrée : chaque mot glisse derrière son masque ;
 * - en continu : un reflet d'or balaie le titre toutes les quelques secondes ;
 * - au survol : les mots ondulent en vague et se teintent d'or, le reflet repasse.
 * Uniquement transform / opacity (+ une couleur au survol).
 */
export default function LivingText({ text, delay = 0, glintOffset = 0 }: LivingTextProps) {
  const words = text.split(' ').filter(Boolean);
  return (
    <span
      className={styles.livingText}
      aria-label={text}
      role="text"
      style={{ '--glint-offset': `${glintOffset}s` } as React.CSSProperties}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className={styles.wordMask}
          aria-hidden="true"
          style={{ '--word-i': index } as React.CSSProperties}
        >
          <span className={styles.wordGlide} style={{ '--word-delay': `${delay + index * 80}ms` } as React.CSSProperties}>
            {word}
          </span>
          {index < words.length - 1 ? '\u00a0' : null}
        </span>
      ))}
      <span className={styles.glintClip} aria-hidden="true">
        <span className={styles.textGlint} />
      </span>
    </span>
  );
}
