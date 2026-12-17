import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import type { CardTone } from '@/components/cards/cardTones';
import styles from './SheetSelectorCard.module.css';

interface SheetSelectorCardProps {
  icon: LuxeIconName;
  title: string;
  value?: string;
  caption?: string;
  share?: number; // 0..1
  tone?: CardTone;
  active: boolean;
  onSelect: () => void;
}

/** Carte-onglet : sélectionne une feuille de données. Active = écrin onyx et liseré d'or. */
export default function SheetSelectorCard({ icon, title, value, caption, share, tone = 'gold', active, onSelect }: SheetSelectorCardProps) {
  return (
    <button
      type="button"
      data-no-morph
      role="tab"
      aria-selected={active}
      className={`${styles.sheetSelectorCard} ${styles[tone]} ${active ? styles.isActive : ''}`}
      onClick={onSelect}
    >
      <span className={styles.selectorTop}>
        <span className={styles.selectorGlyph}>
          <LuxeIcon name={icon} size={19} />
        </span>
        <span className={styles.selectorCheck} aria-hidden="true">
          <LuxeIcon name="check" size={13} strokeWidth={2.6} />
        </span>
      </span>
      <span className={styles.selectorTitle}>{title}</span>
      {value && <span className={styles.selectorValue}>{value}</span>}
      {caption && <span className={styles.selectorCaption}>{caption}</span>}
      {share !== undefined && (
        <span className={styles.selectorShare} aria-hidden="true">
          <span className={styles.selectorShareFill} style={{ transform: `scaleX(${Math.max(0, Math.min(1, share))})` }} />
        </span>
      )}
    </button>
  );
}
