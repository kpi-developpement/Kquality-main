'use client';

import dynamic from 'next/dynamic';

/** Le canvas Three.js n'est chargé qu'après l'hydratation : la première peinture reste instantanée. */
const SilkTopographyCanvas = dynamic(() => import('./SilkTopographyCanvas'), { ssr: false, loading: () => null });

export default function SilkTopographyLoader() {
  return <SilkTopographyCanvas />;
}
