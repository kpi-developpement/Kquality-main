/**
 * Entrées « ambiantes » partagées, lues par la boucle d'animation sans jamais passer par React :
 * position du pointeur, progression du défilement de la zone principale et facteur de calme
 * (saisie en cours ou survol d'un tableau dense → le fond ralentit pour reposer les yeux).
 */
export const ambient = {
  pointerX: 0.5,
  pointerY: 0.5,
  pointerSpeed: 0,
  scroll: 0,
  calmTarget: 0,
};

let bound = false;
let focusCalm = 0;
let tableCalm = 0;

function refreshCalm() {
  ambient.calmTarget = Math.max(focusCalm, tableCalm);
}

export function bindAmbientInput() {
  if (bound || typeof window === 'undefined') return;
  bound = true;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX / window.innerWidth;
      const y = 1 - e.clientY / window.innerHeight;
      const now = e.timeStamp;
      if (lastT) {
        const dt = Math.max(now - lastT, 1);
        const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY) / dt;
        ambient.pointerSpeed = Math.min(1, Math.max(ambient.pointerSpeed, speed * 0.6));
      }
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      ambient.pointerX = x;
      ambient.pointerY = y;
    },
    { passive: true },
  );

  document.addEventListener('focusin', (e) => {
    const target = e.target as HTMLElement | null;
    focusCalm = target?.matches('input, select, textarea, [role="combobox"], [contenteditable="true"]') ? 1 : 0;
    refreshCalm();
  });
  document.addEventListener('focusout', () => {
    focusCalm = 0;
    refreshCalm();
  });

  document.addEventListener(
    'pointerover',
    (e) => {
      const target = e.target as HTMLElement | null;
      tableCalm = target?.closest('table, [data-dense]') ? 0.65 : 0;
      refreshCalm();
    },
    { passive: true },
  );
}
