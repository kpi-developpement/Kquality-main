'use client';

import dynamic from 'next/dynamic';

/**
 * Charge three.js et la scène uniquement côté client, après le premier rendu.
 * Fallback : LuxeAuroraBg (CSS pur) déjà affiché en dessous.
 */
const GoldOrbitScene = dynamic(
  () => import('@/components/backgrounds/GoldOrbitScene/GoldOrbitScene'),
  { ssr: false, loading: () => null }
);

export default function GoldOrbitSceneLoader() {
  return <GoldOrbitScene />;
}
