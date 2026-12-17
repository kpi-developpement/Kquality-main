import styles from './WordReveal.module.css';

interface WordRevealProps {
  text: string;
  /** Délai initial (ms) avant le premier mot. */
  delay?: number;
}

/** Révélation mot à mot (masque + montée), CSS pur, sans JS client. */
export default function WordReveal({ text, delay = 0 }: WordRevealProps) {
  const words = text.split(' ');
  return (
    <span className={styles.wordReveal} aria-label={text} role="text">
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className={styles.wordMask} aria-hidden="true">
          <span className={styles.wordInner} style={{ '--word-delay': `${delay + index * 90}ms` } as React.CSSProperties}>
            {word}
          </span>
          {index < words.length - 1 ? '\u00a0' : null}
        </span>
      ))}
    </span>
  );
}
