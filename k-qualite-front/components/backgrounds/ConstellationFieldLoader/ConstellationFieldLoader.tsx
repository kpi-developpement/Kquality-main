'use client';

import dynamic from 'next/dynamic';

/**
 * Charge le canvas interactif uniquement côté client, après le premier rendu.
 * Pas de fallback ici : MeshGlowBg (CSS pur) est déjà affiché en dessous.
 */
const ConstellationField = dynamic(
  () => import('@/components/backgrounds/ConstellationField/ConstellationField'),
  { ssr: false, loading: () => null }
);

export default function ConstellationFieldLoader() {
  return <ConstellationField />;
}
