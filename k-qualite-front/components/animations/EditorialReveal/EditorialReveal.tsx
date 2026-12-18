import styles from './EditorialReveal.module.css';

interface EditorialRevealProps {
  text: string;
  /** Délai initial (ms) avant le premier mot. */
  delay?: number;
  /** Écart entre deux mots (ms) : 90 pour un titre, 60 pour un surtitre. */
  stagger?: number;
}

/**
 * Révélation éditoriale « magazine » : chaque mot glisse de translateY(105%)
 * à 0 derrière un masque overflow:hidden. Composant serveur, CSS pur.
 */
export default function EditorialReveal({ text, delay = 0, stagger = 90 }: EditorialRevealProps) {
  const words = text.split(' ').filter(Boolean);
  return (
    <span className={styles.editorialReveal} aria-label={text} role="text">
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className={styles.wordMask}
          aria-hidden="true"
          style={{ '--word-i': index } as React.CSSProperties}
        >
          <span
            className={styles.wordGlide}
            style={{ '--word-delay': `${delay + index * stagger}ms` } as React.CSSProperties}
          >
            {word}
          </span>
          {index < words.length - 1 ? '\u00a0' : null}
        </span>
      ))}
    </span>
  );
}
