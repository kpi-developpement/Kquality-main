import { ChartLine } from 'lucide-react';
import GlassPanelCard from '@/components/cards/GlassPanelCard/GlassPanelCard';
import styles from './CqTrendChart.module.css';

interface CqTrendChartProps {
  dataRacc: number[];
  dataSav: number[];
  labels: string[];
  isLoading: boolean;
}

type Point = number | null;

const WIDTH = 800;
const HEIGHT = 250;
const BASELINE = 90;
const CHART_ICON = <ChartLine strokeWidth={2} aria-hidden="true" />;

/** Un mois sans import renvoie 0 : c'est une absence de données, pas une chute. */
const toPoints = (values: number[]): Point[] => values.map((v) => (Number.isFinite(v) && v > 0 ? v : null));
const fmt = (v: number) => v.toFixed(1).replace('.', ',');

/** Domaine vertical calé sur les données (au moins 4 points d'écart). */
function yDomain(values: number[]): [number, number] {
  if (!values.length) return [88, 100];
  let lo = Math.floor(Math.min(...values) - 1);
  let hi = Math.ceil(Math.max(...values) + 1);
  if (hi - lo < 4) { const mid = (hi + lo) / 2; lo = Math.floor(mid - 2); hi = Math.ceil(mid + 2); }
  return [Math.max(0, lo), Math.min(102, hi)];
}

/** Segments continus (un mois manquant coupe la courbe). */
function segments(points: Point[]): { i: number; v: number }[][] {
  const out: { i: number; v: number }[][] = [];
  let run: { i: number; v: number }[] = [];
  points.forEach((v, i) => {
    if (v === null) { if (run.length) out.push(run); run = []; } else run.push({ i, v });
  });
  if (run.length) out.push(run);
  return out;
}

/** Dernière valeur connue et écart avec la précédente. */
function latestDelta(points: Point[]) {
  const known = points.filter((v): v is number => v !== null);
  const last = known.at(-1) ?? null;
  const prev = known.length > 1 ? known[known.length - 2] : null;
  return { last, delta: last !== null && prev !== null ? last - prev : null };
}

/**
 * Observatoire du CQ sur 6 mois : courbes RACC (or) et SAV (saphir) sur un axe ajusté
 * aux données, mois sans import hachurés, ligne de base contractuelle à 90 %, et une
 * colonne par mois qui révèle un réticule et les valeurs au survol (CSS pur).
 */
export default function CqTrendChart({ dataRacc, dataSav, labels, isLoading }: CqTrendChartProps) {
  const legend = (
    <div className={styles.chartLegend}>
      <span className={styles.legendItem}><i className={styles.swatchGold} /> RACC</span>
      <span className={styles.legendItem}><i className={styles.swatchSapphire} /> SAV</span>
      <span className={styles.periodChip}>6 derniers mois</span>
    </div>
  );

  if (isLoading || !dataRacc.length) {
    return (
      <GlassPanelCard eyebrow="Performance" title="Évolution du CQ" icon={CHART_ICON} actions={legend}>
        <div className={styles.chartSkeleton} aria-busy="true">
          <span className={styles.skeletonWave} />
          <p>Calcul des courbes…</p>
        </div>
      </GlassPanelCard>
    );
  }

  const racc = toPoints(dataRacc);
  const sav = toPoints(dataSav);
  const known = [...racc, ...sav].filter((v): v is number => v !== null);
  const [lo, hi] = yDomain(known);
  const count = labels.length;
  const step = WIDTH / Math.max(count - 1, 1);
  const x = (i: number) => (count === 1 ? WIDTH / 2 : i * step);
  const y = (v: number) => HEIGHT - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * HEIGHT;
  const ticks = Array.from({ length: 5 }, (_, k) => lo + ((hi - lo) * k) / 4);

  const curve = (run: { i: number; v: number }[]) =>
    run.reduce((d, p, k) => {
      if (k === 0) return `M ${x(p.i)},${y(p.v)}`;
      const prev = run[k - 1];
      const cx = (x(prev.i) + x(p.i)) / 2;
      return `${d} C ${cx},${y(prev.v)} ${cx},${y(p.v)} ${x(p.i)},${y(p.v)}`;
    }, '');
  const area = (run: { i: number; v: number }[]) =>
    run.length > 1 ? `${curve(run)} L ${x(run[run.length - 1].i)},${HEIGHT} L ${x(run[0].i)},${HEIGHT} Z` : '';

  const readouts = [
    { key: 'racc', name: 'RACC', tone: styles.readGold, ...latestDelta(racc) },
    { key: 'sav', name: 'SAV', tone: styles.readSapphire, ...latestDelta(sav) },
  ];
  const missing = labels.map((_, i) => racc[i] === null && sav[i] === null);
  const bandHalf = step / 2;

  return (
    <GlassPanelCard eyebrow="Performance" title="Évolution du CQ" icon={CHART_ICON} actions={legend}>
      <div className={styles.readoutRow}>
        {readouts.map((r) => (
          <div key={r.key} className={`${styles.readoutChip} ${r.tone}`}>
            <span className={styles.readJewel} aria-hidden="true" />
            <span className={styles.readName}>{r.name}</span>
            <strong className={styles.readValue}>{r.last === null ? '—' : `${fmt(r.last)} %`}</strong>
            {r.delta !== null && (
              <span className={`${styles.readDelta} ${r.delta > 0 ? styles.deltaUp : r.delta < 0 ? styles.deltaDown : styles.deltaFlat}`}>
                {r.delta > 0 ? '▲ +' : r.delta < 0 ? '▼ ' : '= '}{fmt(r.delta)} pt
              </span>
            )}
          </div>
        ))}
        <span className={styles.readHint}>Survolez un mois pour le détail</span>
      </div>

      <svg className={styles.chartSvg} viewBox={`-52 -38 ${WIDTH + 84} ${HEIGHT + 78}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Évolution du CQ RACC et SAV sur 6 mois">
        <defs>
          <linearGradient id="cqGoldArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#d4a548" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#d4a548" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cqSapphireArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#3f6fb8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3f6fb8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cqGoldStroke" gradientUnits="userSpaceOnUse" x1="0" x2={WIDTH} y1="0" y2="0">
            <stop offset="0%" stopColor="#9a6f1f" />
            <stop offset="50%" stopColor="#e6c47a" />
            <stop offset="100%" stopColor="#b8862b" />
          </linearGradient>
          <pattern id="cqMissingHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(184, 134, 43, 0.22)" strokeWidth="2" />
          </pattern>
        </defs>

        {missing.map((isMissing, i) => isMissing && (
          <g key={`gap-${i}`}>
            <rect x={Math.max(-20, x(i) - bandHalf * 0.6)} y={0} width={bandHalf * 1.2} height={HEIGHT} rx="10" fill="url(#cqMissingHatch)" />
            <text x={x(i)} y={HEIGHT / 2} textAnchor="middle" className={styles.missingText}>Pas d&apos;import</text>
          </g>
        ))}

        {ticks.map((val) => (
          <g key={val}>
            <line x1="0" y1={y(val)} x2={WIDTH} y2={y(val)} className={styles.gridLine} />
            <text x="-14" y={y(val) + 4} textAnchor="end" className={styles.axisText}>{fmt(val)}%</text>
          </g>
        ))}

        {BASELINE > lo && BASELINE < hi && (
          <g className={styles.baseline}>
            <line x1="0" y1={y(BASELINE)} x2={WIDTH} y2={y(BASELINE)} />
            <text x={WIDTH} y={y(BASELINE) - 8} textAnchor="end">Base contractuelle 90 %</text>
          </g>
        )}

        {segments(sav).map((run, k) => <path key={`sa-${k}`} d={area(run)} fill="url(#cqSapphireArea)" className={styles.areaFade} />)}
        {segments(racc).map((run, k) => <path key={`ra-${k}`} d={area(run)} fill="url(#cqGoldArea)" className={styles.areaFade} />)}
        {segments(sav).map((run, k) => <path key={`sl-${k}`} d={curve(run)} className={`${styles.curve} ${styles.curveSapphire}`} pathLength={1} />)}
        {segments(racc).map((run, k) => <path key={`rl-${k}`} d={curve(run)} className={`${styles.curve} ${styles.curveGold}`} stroke="url(#cqGoldStroke)" pathLength={1} />)}

        {sav.map((v, i) => v !== null && (
          <circle key={`sp-${i}`} cx={x(i)} cy={y(v)} r="5" className={`${styles.point} ${styles.pointSapphire}`} style={{ animationDelay: `${0.9 + i * 0.08}s` }} />
        ))}
        {racc.map((v, i) => v !== null && (
          <circle key={`rp-${i}`} cx={x(i)} cy={y(v)} r="6" className={`${styles.point} ${styles.pointGold}`} style={{ animationDelay: `${1.1 + i * 0.08}s` }} />
        ))}

        {labels.map((label, i) => (
          <text key={`lbl-${i}`} x={x(i)} y={HEIGHT + 32} textAnchor="middle" className={`${styles.axisText} ${missing[i] ? styles.axisMuted : ''} ${i === count - 1 ? styles.axisCurrent : ''}`}>{label}</text>
        ))}

        {/* Colonnes de survol : réticule + carte de valeurs */}
        {labels.map((label, i) => {
          const cardX = Math.max(0, Math.min(WIDTH - 150, x(i) - 75));
          return (
            <g key={`band-${i}`} className={styles.monthBand}>
              <line x1={x(i)} y1={0} x2={x(i)} y2={HEIGHT} className={styles.crosshair} />
              <g className={styles.hoverBadge} transform={`translate(${cardX} -34)`}>
                <rect width="150" height="28" rx="14" />
                <text x="12" y="18" className={styles.hoverMonth}>{label}</text>
                <text x="60" y="18" className={styles.hoverGold}>{racc[i] === null ? '—' : fmt(racc[i] as number)}</text>
                <text x="104" y="18" className={styles.hoverSapphire}>{sav[i] === null ? '—' : fmt(sav[i] as number)}</text>
              </g>
              <rect x={x(i) - bandHalf} y={-10} width={step} height={HEIGHT + 50} className={styles.bandHit} />
            </g>
          );
        })}
      </svg>
    </GlassPanelCard>
  );
}
