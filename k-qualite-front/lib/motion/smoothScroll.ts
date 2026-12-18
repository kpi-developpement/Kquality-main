import Lenis from 'lenis';
import { addFrameTick } from './frameLoop';
import { getPerfTier, isCoarsePointer, onPerfTierChange, prefersReducedMotion } from './perfGovernor';
import { ambient } from './ambientInput';

/**
 * Défilement inertiel (Lenis) de la zone principale, piloté par la boucle partagée.
 * Désactivé sur écran tactile, en mouvement réduit et dès que le watchdog passe en « low ».
 * Publie aussi la progression de défilement (0..1) pour le fond 3D et la barre dorée.
 */
export function startSmoothScroll(): () => void {
  const wrapper = document.querySelector<HTMLElement>('.main-content');
  const content = wrapper?.querySelector<HTMLElement>('.main-scroll-content');
  if (!wrapper || !content) return () => {};

  let lenis: Lenis | null = null;
  const canSmooth = () => !isCoarsePointer() && !prefersReducedMotion() && getPerfTier() !== 'low';

  if (canSmooth()) {
    lenis = new Lenis({
      wrapper,
      content,
      autoRaf: false,
      lerp: 0.11,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      prevent: (node: HTMLElement) =>
        Boolean(node.closest?.('[data-lenis-prevent], [role="dialog"], [role="listbox"], textarea')),
    });
  }

  const offTier = onPerfTierChange((tier) => {
    if (tier === 'low' && lenis) {
      lenis.destroy();
      lenis = null;
    }
  });

  const stopTick = addFrameTick((time) => {
    lenis?.raf(time);
    const max = wrapper.scrollHeight - wrapper.clientHeight;
    ambient.scroll = max > 0 ? wrapper.scrollTop / max : 0;
  });

  return () => {
    stopTick();
    offTier();
    lenis?.destroy();
  };
}

/** Remonte en haut de page (navigation) sans animation. */
export function resetMainScroll() {
  const wrapper = document.querySelector<HTMLElement>('.main-content');
  if (wrapper) wrapper.scrollTop = 0;
}
