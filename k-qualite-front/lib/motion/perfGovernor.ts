import { addFrameTick } from './frameLoop';

/**
 * Watchdog FPS : mesure le débit d'images sur des fenêtres glissantes de 2 s et dégrade
 * l'expérience de façon définitive pour la session (pas d'oscillation) :
 *  - high   : tout est actif
 *  - medium : < 50 FPS → canvas en DPR 1, poussière divisée par deux, plus d'inclinaison 3D
 *  - low    : < 38 FPS → fond 3D figé sur une image fixe, défilement inertiel coupé
 * Le palier est aussi exposé en CSS via <html data-perf="…">.
 */
export type PerfTier = 'high' | 'medium' | 'low';

const RANK: Record<PerfTier, number> = { high: 2, medium: 1, low: 0 };
const WINDOW_MS = 2000;

let tier: PerfTier = 'high';
let started = false;
const listeners = new Set<(tier: PerfTier) => void>();

function setTier(next: PerfTier) {
  if (RANK[next] >= RANK[tier]) return;
  tier = next;
  document.documentElement.dataset.perf = next;
  listeners.forEach((listener) => listener(next));
}

export function getPerfTier(): PerfTier {
  return tier;
}

export function onPerfTierChange(listener: (tier: PerfTier) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

export function startPerfGovernor() {
  if (started || typeof window === 'undefined') return;
  started = true;
  document.documentElement.dataset.perf = tier;
  if (prefersReducedMotion()) document.documentElement.dataset.motion = 'reduced';

  let frames = 0;
  let windowStart = 0;
  let warmup = 1; // la première fenêtre (chargement, compilation des shaders) ne compte pas

  const unsubscribe = addFrameTick((time) => {
    if (!windowStart) {
      windowStart = time;
      return;
    }
    frames++;
    const elapsed = time - windowStart;
    if (elapsed < WINDOW_MS) return;
    const fps = (frames * 1000) / elapsed;
    frames = 0;
    windowStart = time;
    if (warmup > 0) {
      warmup--;
      return;
    }
    if (fps < 38) setTier('low');
    else if (fps < 50) setTier('medium');
    if (tier === 'low') unsubscribe();
  });

  // Un onglet remis au premier plan repart sur une fenêtre neuve.
  document.addEventListener('visibilitychange', () => {
    frames = 0;
    windowStart = 0;
    warmup = 1;
  });
}
