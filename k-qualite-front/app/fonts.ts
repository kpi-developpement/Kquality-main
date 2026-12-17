import localFont from 'next/font/local';

/** Police d'interface (chiffres tabulaires, très lisible). */
export const uiFont = localFont({
  src: '../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  variable: '--font-ui',
  weight: '200 800',
  display: 'swap',
});

/** Police d'affichage (titres, grands chiffres) : serif luxe. */
export const displayFont = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2', style: 'normal' },
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2', style: 'italic' },
  ],
  variable: '--font-display',
  weight: '400 900',
  display: 'swap',
});
