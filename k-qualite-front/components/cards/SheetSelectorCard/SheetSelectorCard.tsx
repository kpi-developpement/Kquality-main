import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import MorphingActiveHalo from '@/components/animations/MorphingActiveHalo/MorphingActiveHalo';
import type { CardTone } from '@/components/cards/cardTones';
import styles from './SheetSelectorCard.module.css';

/** Finitions d'écrin : chaque onglet d'une rangée peut avoir sa propre matière. */
export type SheetFinish = 'enamel' | 'ribbon' | 'medallion' | 'porcelain' | 'ticket';
export const SHEET_FINISHES: SheetFinish[] = ['ribbon', 'medallion', 'porcelain', 'ticket', 'enamel'];

const FINISH_CLASS: Record<SheetFinish, string> = {
  enamel: '',
  ribbon: styles.finishRibbon,
  medallion: styles.finishMedallion,
  porcelain: styles.finishPorcelain,
  ticket: styles.finishTicket,
};

interface SheetSelectorCardProps {
  icon: LuxeIconName;
  title: string;
  value?: string;
  caption?: string;
  share?: number; // 0..1
  tone?: CardTone;
  active: boolean;
  finish?: SheetFinish;
  onSelect: () => void;
  /** Groupe du liseré d'or qui glisse vers la carte active. */
  haloGroup?: string;
}

/** Carte-onglet : sélectionne une feuille de données. Active = écrin onyx et liseré d'or. */
export default function SheetSelectorCard({ icon, title, value, caption, share, tone = 'gold', active, finish = 'enamel', onSelect, haloGroup = 'sheet-selector' }: SheetSelectorCardProps) {
  return (
    <button
      type="button"
      data-no-morph
      role="tab"
      aria-selected={active}
      className={`${styles.sheetSelectorCard} ${styles[tone]} ${FINISH_CLASS[finish]} ${active ? styles.isActive : ''}`}
      onClick={onSelect}
    >
      {active && <MorphingActiveHalo group={haloGroup} />}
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
