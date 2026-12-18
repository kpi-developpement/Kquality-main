/**
 * Boucle requestAnimationFrame unique et partagée par tous les effets (fond 3D, curseur,
 * barre de progression, watchdog FPS). Elle s'arrête toute seule quand l'onglet est masqué
 * ou quand plus aucun abonné n'est inscrit. Aucun état React n'est touché ici.
 */
export type FrameTick = (time: number, delta: number) => void;

const ticks = new Set<FrameTick>();
let rafId = 0;
let lastTime = 0;
let running = false;
let visibilityBound = false;

function loop(time: number) {
  const delta = lastTime ? Math.min(time - lastTime, 100) : 16.7;
  lastTime = time;
  ticks.forEach((tick) => tick(time, delta));
  rafId = requestAnimationFrame(loop);
}

function start() {
  if (running || typeof window === 'undefined' || document.hidden || ticks.size === 0) return;
  running = true;
  lastTime = 0;
  rafId = requestAnimationFrame(loop);
}

function stop() {
  running = false;
  cancelAnimationFrame(rafId);
}

function bindVisibility() {
  if (visibilityBound || typeof document === 'undefined') return;
  visibilityBound = true;
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}

export function addFrameTick(tick: FrameTick): () => void {
  bindVisibility();
  ticks.add(tick);
  start();
  return () => {
    ticks.delete(tick);
    if (ticks.size === 0) stop();
  };
}
