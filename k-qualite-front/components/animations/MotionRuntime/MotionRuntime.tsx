'use client';

import { useEffect } from 'react';
import { domAnimation, LazyMotion } from 'framer-motion';
import { startPerfGovernor } from '@/lib/motion/perfGovernor';
import { bindAmbientInput } from '@/lib/motion/ambientInput';
import { startSmoothScroll } from '@/lib/motion/smoothScroll';
import { startRevealDirector } from '@/lib/motion/revealDirector';
import { waitForElement } from '@/lib/motion/waitForElement';

/**
 * Socle d'animation de l'application, monté une seule fois dans le layout :
 * LazyMotion (fonctionnalités DOM chargées en différé, composants `m.*`), watchdog FPS,
 * entrées ambiantes, révélations en cascade et défilement inertiel. Les enfants ne sont jamais re-rendus par ces effets.
 */
export default function MotionRuntime({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    startPerfGovernor();
    bindAmbientInput();
    let stopReveal = () => {};
    let stopScroll = () => {};
    // La zone principale n'existe qu'une fois la session chargée : on l'attend.
    const stopWaiting = waitForElement('.main-scroll-content', () => {
      stopReveal = startRevealDirector();
      stopScroll = startSmoothScroll();
    });
    return () => {
      stopWaiting();
      stopReveal();
      stopScroll();
    };
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
