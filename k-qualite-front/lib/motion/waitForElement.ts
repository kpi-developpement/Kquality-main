/**
 * Attend qu'un élément apparaisse dans le DOM (ex. la zone principale, rendue seulement
 * après le chargement de la session). Retourne une fonction d'annulation.
 */
export function waitForElement(selector: string, onFound: (el: HTMLElement) => void): () => void {
  const existing = document.querySelector<HTMLElement>(selector);
  if (existing) {
    onFound(existing);
    return () => {};
  }
  const observer = new MutationObserver(() => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    observer.disconnect();
    onFound(el);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
