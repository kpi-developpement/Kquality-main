/**
 * Directeur de révélations « vague » : marque les sections de chaque PageFrame
 * (et les cartes des grilles qu'elles contiennent) avec `data-reveal` et un index
 * de cascade, puis pose `data-revealed` une seule fois à l'entrée dans le viewport.
 * Aucun état React : uniquement des attributs DOM, un IntersectionObserver et
 * un MutationObserver regroupé par frame d'animation.
 */
import { getPerfTier, prefersReducedMotion } from './perfGovernor';

const MAX_STAGGERED_CHILDREN = 12;

let started = false;

export function startRevealDirector(): () => void {
  if (started || typeof window === 'undefined') return () => {};
  if (prefersReducedMotion() || getPerfTier() === 'low') return () => {};
  started = true;

  const scrollRoot = document.querySelector<HTMLElement>('.main-content');
  const host = document.querySelector<HTMLElement>('.main-scroll-content') ?? document.body;

  const intersection = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.setAttribute('data-revealed', '');
        intersection.unobserve(el);
      }
    },
    { root: scrollRoot, rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
  );

  const tag = (el: Element, index: number) => {
    if (el.hasAttribute('data-reveal')) return;
    el.setAttribute('data-reveal', '');
    (el as HTMLElement).style.setProperty('--reveal-i', String(index));
    intersection.observe(el);
  };

  // Enveloppes neutres (corps de page, colonnes) : on descend d'un niveau pour animer leurs sections.
  const WRAPPER_CLASS = /(Body|Stack|Column|Sections|Content)(\s|$)/;

  const visit = (parent: Element, depth: number) => {
    for (const section of Array.from(parent.children)) {
      // L'en-tête possède déjà sa propre chorégraphie éditoriale.
      if (section.tagName === 'HEADER' || section.hasAttribute('data-reveal-skip')) continue;
      const display = getComputedStyle(section).display;
      const kids = section.children;
      if ((display === 'grid' || display === 'inline-grid') && kids.length > 1 && kids.length <= MAX_STAGGERED_CHILDREN) {
        Array.from(kids).forEach((kid, i) => tag(kid, i));
      } else if (depth < 2 && kids.length > 1 && WRAPPER_CLASS.test(section.className)) {
        visit(section, depth + 1);
      } else {
        tag(section, 0);
      }
    }
  };

  const scan = () => {
    host.querySelectorAll('[data-page-frame]').forEach((frame) => visit(frame, 0));
  };

  let scheduled = 0;
  const scheduleScan = () => {
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      scan();
    });
  };

  const mutation = new MutationObserver(scheduleScan);
  mutation.observe(host, { childList: true, subtree: true });

  document.documentElement.setAttribute('data-reveal-ready', '');
  scan();

  return () => {
    started = false;
    mutation.disconnect();
    intersection.disconnect();
    if (scheduled) cancelAnimationFrame(scheduled);
    document.documentElement.removeAttribute('data-reveal-ready');
    host.querySelectorAll('[data-reveal]').forEach((el) => el.setAttribute('data-revealed', ''));
  };
}
