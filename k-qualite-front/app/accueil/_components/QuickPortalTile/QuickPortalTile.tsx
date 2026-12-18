import Link from 'next/link';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import LivingText from '@/components/animations/LivingText/LivingText';
import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import type { AppPortal } from '@/lib/appAtlas';
import styles from './QuickPortalTile.module.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const SIZE_CLASS: Record<AppPortal['size'], string> = {
  grand: styles.sizeGrand,
  full: styles.sizeFull,
  tall: styles.sizeTall,
  wide: styles.sizeWide,
  base: styles.sizeBase,
};

const FINISH_CLASS: Record<AppPortal['finish'], string> = {
  lacquer: styles.finishLacquer,
  ivory: styles.finishIvory,
  porcelain: styles.finishPorcelain,
  gold: styles.finishGold,
};

interface QuickPortalTileProps {
  portal: AppPortal;
  index: number;
  /** Chiffre vivant de la section (ex. « 12 en attente »). */
  metric?: string;
}

/**
 * Porte d'accès rapide de la mosaïque : numéro romain, pictogramme, titre vivant,
 * résumé de la section, mots-clés et chiffre du moment. Au survol, la porte « s'ouvre » :
 * le pictogramme grossit, les mots-clés montent et la flèche part vers la droite.
 */
export default function QuickPortalTile({ portal, index, metric }: QuickPortalTileProps) {
  return (
    <Link
      href={portal.href}
      data-no-morph
      className={`${styles.quickPortalTile} ${SIZE_CLASS[portal.size]} ${FINISH_CLASS[portal.finish]}`}
      style={{ '--portal-i': index } as React.CSSProperties}
    >
      <span className={styles.portalHalo} aria-hidden="true" />
      <span className={styles.portalNumeral} aria-hidden="true">{ROMAN[index] ?? index + 1}</span>

      <span className={styles.portalTop}>
        <span className={styles.portalGlyph}>
          <LuxeIcon name={portal.icon} size={portal.size === 'grand' ? 26 : 21} />
        </span>
        {metric && portal.size !== 'grand' && portal.size !== 'tall' && <span className={styles.portalMetric}>{metric}</span>}
      </span>

      <span className={styles.portalCopy}>
        <span className={styles.portalTitle}>
          <LivingText text={portal.title} delay={200 + index * 70} glintOffset={index * 0.8} />
        </span>
        <span className={styles.portalSummary}>{portal.summary}</span>
      </span>

      {metric && (portal.size === 'grand' || portal.size === 'tall') && (
        <span className={styles.portalShowcase}>
          <span className={styles.showcaseLabel}>En ce moment</span>
          <span className={styles.showcaseValue}>
            <RollingNumber value={metric} />
          </span>
        </span>
      )}

      <span className={styles.portalFooter}>
        <span className={styles.portalActions}>
          {portal.actions.map((action, i) => (
            <span key={action} className={styles.actionChip} style={{ '--chip-i': i } as React.CSSProperties}>
              {action}
            </span>
          ))}
        </span>
        <span className={styles.portalArrow} aria-hidden="true">
          <LuxeIcon name="arrowRight" size={18} />
        </span>
      </span>
    </Link>
  );
}
