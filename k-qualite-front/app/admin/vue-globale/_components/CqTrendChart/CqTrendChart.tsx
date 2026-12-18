import { ChartLine } from 'lucide-react';
import GlassPanelCard from '@/components/cards/GlassPanelCard/GlassPanelCard';
import styles from './CqTrendChart.module.css';

interface CqTrendChartProps {
  dataRacc: number[];
  dataSav: number[];
  labels: string[];
  isLoading: boolean;
}

const WIDTH = 800;
const HEIGHT = 240;
const MIN_Y = 90;
const MAX_Y = 100;
const Y_TICKS = [90, 92.5, 95, 97.5, 100];

const getX = (index: number, count: number) => (index / Math.max(count - 1, 1)) * WIDTH;
const getY = (val: number) => {
  if (val === 0) return HEIGHT;
  const clamped = Math.max(MIN_Y, Math.min(MAX_Y, val));
  return HEIGHT - ((clamped - MIN_Y) / (MAX_Y - MIN_Y)) * HEIGHT;
};

/** Courbe de Bézier horizontale lissée. */
function smoothPath(data: number[]) {
  if (!data.length) return '';
  let path = `M ${getX(0, data.length)},${getY(data[0])}`;
  for (let i = 0; i < data.length - 1; i++) {
    const x0 = getX(i, data.length);
    const x1 = getX(i + 1, data.length);
    const cx = (x0 + x1) / 2;
    path += ` C ${cx},${getY(data[i])} ${cx},${getY(data[i + 1])} ${x1},${getY(data[i + 1])}`;
  }
  return path;
}

const CHART_ICON = <ChartLine strokeWidth={2} aria-hidden="true" />;

/** Graphique d'évolution du CQ (RACC en or, SAV en onyx) sur 6 mois. */
export default function CqTrendChart({ dataRacc, dataSav, labels, isLoading }: CqTrendChartProps) {
  const legend = (
    <div className={styles.chartLegend}>
      <span className={styles.legendItem}><i className={styles.swatchGold} /> RACC</span>
      <span className={styles.legendItem}><i className={styles.swatchOnyx} /> SAV</span>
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

  const pathRacc = smoothPath(dataRacc);
  const pathSav = smoothPath(dataSav);
  const close = ` L ${WIDTH},${HEIGHT} L 0,${HEIGHT} Z`;

  return (
    <GlassPanelCard eyebrow="Performance" title="Évolution du CQ" icon={CHART_ICON} actions={legend}>
      <svg className={styles.chartSvg} viewBox={`-44 -14 ${WIDTH + 64} ${HEIGHT + 48}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Évolution du CQ RACC et SAV sur 6 mois">
        <defs>
          <linearGradient id="cqGoldArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#d4a548" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#d4a548" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cqOnyxArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2b251d" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#2b251d" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cqGoldStroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#9a6f1f" />
            <stop offset="50%" stopColor="#e6c47a" />
            <stop offset="100%" stopColor="#b8862b" />
          </linearGradient>
        </defs>

        {Y_TICKS.map((val) => (
          <g key={val}>
            <line x1="0" y1={getY(val)} x2={WIDTH} y2={getY(val)} className={styles.gridLine} />
            <text x="-12" y={getY(val) + 4} textAnchor="end" className={styles.axisText}>{val}%</text>
          </g>
        ))}

        <path d={pathSav + close} fill="url(#cqOnyxArea)" className={styles.areaFade} />
        <path d={pathRacc + close} fill="url(#cqGoldArea)" className={styles.areaFade} />
        <path d={pathSav} className={`${styles.curve} ${styles.curveOnyx}`} pathLength={1} />
        <path d={pathRacc} className={`${styles.curve} ${styles.curveGold}`} stroke="url(#cqGoldStroke)" pathLength={1} />

        {dataSav.map((val, i) => (
          <circle key={`sav-${i}`} cx={getX(i, dataSav.length)} cy={getY(val)} r="5" className={`${styles.point} ${styles.pointOnyx}`} style={{ animationDelay: `${0.9 + i * 0.08}s` }}>
            <title>{`SAV ${labels[i]} : ${val.toFixed(2)} %`}</title>
          </circle>
        ))}
        {dataRacc.map((val, i) => (
          <circle key={`racc-${i}`} cx={getX(i, dataRacc.length)} cy={getY(val)} r="6" className={`${styles.point} ${styles.pointGold}`} style={{ animationDelay: `${1.1 + i * 0.08}s` }}>
            <title>{`RACC ${labels[i]} : ${val.toFixed(2)} %`}</title>
          </circle>
        ))}
        {dataRacc.length > 0 && (
          <g
            className={styles.latestPulse}
            style={{ transform: `translate(${getX(dataRacc.length - 1, dataRacc.length)}px, ${getY(dataRacc[dataRacc.length - 1])}px)` }}
            aria-hidden="true"
          >
            <circle r="6" className={styles.pulseHalo} />
            <circle r="6" className={`${styles.pulseHalo} ${styles.pulseHaloLate}`} />
          </g>
        )}

        {labels.map((label, i) => (
          <text key={label + i} x={getX(i, labels.length)} y={HEIGHT + 30} textAnchor="middle" className={styles.axisText}>{label}</text>
        ))}
      </svg>
    </GlassPanelCard>
  );
}
