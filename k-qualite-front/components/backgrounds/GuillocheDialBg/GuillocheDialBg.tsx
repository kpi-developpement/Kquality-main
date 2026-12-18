import { copyAngles, minuteTrack, rosettePath, type RosetteBand } from '@/lib/guilloche';
import DialLightDriver from '@/components/animations/DialLightDriver/DialLightDriver';
import styles from './GuillocheDialBg.module.css';

/* Cadran principal (1000×1000) et médaillon secondaire (600×600). */
const MAIN_BANDS: RosetteBand[] = [
  { id: 'kqMainInner', radius: 150, amplitude: 38, petals: 9, copies: 14 },
  { id: 'kqMainMiddle', radius: 285, amplitude: 32, petals: 14, copies: 18 },
  { id: 'kqMainOuter', radius: 395, amplitude: 20, petals: 22, copies: 12 },
];
const SECONDARY_BANDS: RosetteBand[] = [
  { id: 'kqSecondInner', radius: 120, amplitude: 26, petals: 11, copies: 14 },
  { id: 'kqSecondOuter', radius: 215, amplitude: 14, petals: 18, copies: 10 },
];
const MAIN_RINGS = [215, 345, 438, 470];
const SECONDARY_RINGS = [170, 250];

type Ink = 'gold' | 'sapphire' | 'emerald';

function inkClass(ink: Ink, lit: boolean) {
  if (ink === 'sapphire') return lit ? styles.litSapphire : styles.engravedSapphire;
  if (ink === 'emerald') return lit ? styles.litEmerald : styles.engravedEmerald;
  return lit ? styles.litGold : styles.engravedGold;
}

/** Une strate de gravure : une bande guillochée (copies tournées) dans son propre SVG. */
function BandLayer({ band, size, ink, lit, depthClass }: { band: RosetteBand; size: number; ink: Ink; lit: boolean; depthClass: string }) {
  const c = size / 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={`${styles.dialLayer} ${depthClass}`} aria-hidden="true">
      <g className={`${lit ? styles.litInk : styles.engravedInk} ${inkClass(ink, lit)}`}>
        {copyAngles(band).map((angle) => (
          <use key={angle} href={`#${band.id}`} transform={`rotate(${angle} ${c} ${c})`} />
        ))}
      </g>
    </svg>
  );
}

/** Géométrie partagée (définie une seule fois, réutilisée par toutes les strates et la loupe). */
function DialDefinitions() {
  return (
    <svg className={styles.dialDefs} aria-hidden="true">
      <defs>
        {MAIN_BANDS.map((b) => (
          <path key={b.id} id={b.id} d={rosettePath(500, 500, b)} />
        ))}
        {SECONDARY_BANDS.map((b) => (
          <path key={b.id} id={b.id} d={rosettePath(300, 300, b, 480)} />
        ))}
        <path id="kqMainTrack" d={minuteTrack(500, 500, 470)} />
      </defs>
    </svg>
  );
}

/**
 * Cadran principal en strates : anneaux de base au fond, rosaces de plus en plus
 * hautes, lunette polie au sommet. Incliné en perspective, il révèle sa profondeur
 * quand la souris le fait pivoter.
 */
function MainDial({ lit }: { lit: boolean }) {
  return (
    <div className={`${styles.dialRig} ${styles.mainDial}`} data-dial-tilt>
      <span className={styles.dialDepthShadow} />
      <svg viewBox="0 0 1000 1000" className={`${styles.dialLayer} ${styles.depthBase}`} aria-hidden="true">
        <g className={`${lit ? styles.litInk : styles.engravedInk} ${inkClass('gold', lit)}`}>
          {MAIN_RINGS.map((r) => (
            <circle key={r} cx={500} cy={500} r={r} />
          ))}
          <use href="#kqMainTrack" />
        </g>
      </svg>
      <BandLayer band={MAIN_BANDS[2]} size={1000} ink="gold" lit={lit} depthClass={styles.depthLow} />
      <BandLayer band={MAIN_BANDS[1]} size={1000} ink="sapphire" lit={lit} depthClass={styles.depthMid} />
      <BandLayer band={MAIN_BANDS[0]} size={1000} ink="gold" lit={lit} depthClass={styles.depthHigh} />
      <span className={styles.polishedBezel} />
      <span className={styles.centerJewel} />
    </div>
  );
}

function SecondaryDial({ lit }: { lit: boolean }) {
  return (
    <div className={`${styles.dialRig} ${styles.secondaryDial}`} data-dial-tilt>
      <span className={styles.dialDepthShadow} />
      <svg viewBox="0 0 600 600" className={`${styles.dialLayer} ${styles.depthBase}`} aria-hidden="true">
        <g className={`${lit ? styles.litInk : styles.engravedInk} ${inkClass('gold', lit)}`}>
          {SECONDARY_RINGS.map((r) => (
            <circle key={r} cx={300} cy={300} r={r} />
          ))}
        </g>
      </svg>
      <BandLayer band={SECONDARY_BANDS[1]} size={600} ink="gold" lit={lit} depthClass={styles.depthLow} />
      <BandLayer band={SECONDARY_BANDS[0]} size={600} ink="emerald" lit={lit} depthClass={styles.depthMid} />
      <span className={styles.polishedBezel} />
    </div>
  );
}

function DialScene({ lit }: { lit: boolean }) {
  return (
    <div className={styles.dialStage}>
      <MainDial lit={lit} />
      <SecondaryDial lit={lit} />
    </div>
  );
}

/**
 * Fond global « cadran guilloché 3D » (Server Component). Les cadrans sont des strates
 * empilées en profondeur (translateZ) ; la souris les fait pivoter doucement et promène
 * une loupe de lumière qui fait briller la gravure en or, saphir et émeraude.
 * Uniquement transform et opacity, rien n'est recalculé côté React.
 */
export default function GuillocheDialBg() {
  return (
    <div className={styles.guillocheDialBg} data-dial-root aria-hidden="true">
      <DialDefinitions />
      <div className={styles.washLayer}>
        <span className={`${styles.colorWash} ${styles.washSapphire}`} />
        <span className={`${styles.colorWash} ${styles.washEmerald}`} />
        <span className={`${styles.colorWash} ${styles.washChampagne}`} />
      </div>

      <span className={styles.sunburst} />

      <DialScene lit={false} />

      <span className={styles.lensGlow} data-dial-glow />
      <div className={styles.lightLens} data-dial-lens>
        <div className={styles.lensCanvas} data-dial-canvas>
          <DialScene lit />
        </div>
      </div>

      <span className={styles.paperGrain} />
      <DialLightDriver />
    </div>
  );
}
