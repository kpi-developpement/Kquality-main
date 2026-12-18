'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { resetMainScroll } from '@/lib/motion/smoothScroll';

/** Feuille isolée : à chaque navigation la zone principale revient en haut (rien d'autre ne se re-rend). */
export default function RouteScrollReset() {
  const pathname = usePathname();
  useEffect(() => {
    resetMainScroll();
  }, [pathname]);
  return null;
}
