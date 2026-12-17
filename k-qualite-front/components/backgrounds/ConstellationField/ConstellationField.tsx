'use client';

import { useEffect, useRef } from 'react';
import styles from './ConstellationField.module.css';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  spin: number;
  morph: number; // 0 = cercle, 1 = forme géométrique (près du curseur)
  sides: number; // 3 = triangle, 4 = losange, 6 = hexagone
};

type Shockwave = { x: number; y: number; radius: number; life: number };

const PALETTE = [
  [59, 130, 246],  // bleu
  [139, 92, 246],  // violet
  [6, 182, 212],   // cyan
  [236, 72, 153],  // rose
] as const;

const LINK_DISTANCE = 130;
const CURSOR_RADIUS = 170;
const MAX_DPR = 1.5;

/**
 * Canvas interactif : constellation de particules qui fuient le curseur,
 * changent de forme (cercle -> polygone) quand la souris approche,
 * et explosent en onde de choc au clic.
 */
export default function ConstellationField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    const shockwaves: Shockwave[] = [];
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
    let frameId = 0;
    let running = true;
    let time = 0;

    const createParticle = (): Particle => {
      const sidesOptions = [3, 4, 6];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        size: 1.6 + Math.random() * 2.6,
        hue: Math.floor(Math.random() * PALETTE.length),
        spin: Math.random() * Math.PI * 2,
        morph: 0,
        sides: sidesOptions[Math.floor(Math.random() * sidesOptions.length)],
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.max(40, Math.min(120, Math.floor((width * height) / 14000)));
      if (particles.length > target) particles = particles.slice(0, target);
      while (particles.length < target) particles.push(createParticle());
    };

    const drawShape = (p: Particle, alpha: number) => {
      const [r, g, b] = PALETTE[p.hue];
      const radius = p.size * (1 + p.morph * 1.9);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;

      if (p.morph < 0.05) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // Morph : on interpole entre un cercle (beaucoup de sommets) et un polygone
      const vertexCount = Math.round(24 - (24 - p.sides) * p.morph);
      ctx.beginPath();
      for (let i = 0; i <= vertexCount; i++) {
        const angle = p.spin + (i / vertexCount) * Math.PI * 2;
        const px = p.x + Math.cos(angle) * radius;
        const py = p.y + Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      if (p.morph > 0.4) {
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.35 * p.morph})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 2.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const step = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      // Le curseur est lissé pour un mouvement "liquide"
      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;

      // Halo qui suit la souris
      if (pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, CURSOR_RADIUS * 1.4);
        glow.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
        glow.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(pointer.x - CURSOR_RADIUS * 1.4, pointer.y - CURSOR_RADIUS * 1.4, CURSOR_RADIUS * 2.8, CURSOR_RADIUS * 2.8);
      }

      // Ondes de choc
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const w = shockwaves[i];
        w.radius += 9;
        w.life -= 0.022;
        if (w.life <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(139, 92, 246, ${w.life * 0.5})`;
        ctx.lineWidth = 2.5 * w.life;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Physique des particules
      for (const p of particles) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;

        if (pointer.active && dist < CURSOR_RADIUS) {
          const force = (1 - dist / CURSOR_RADIUS) * 0.9;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          p.morph += (1 - p.morph) * 0.12;
        } else {
          p.morph += (0 - p.morph) * 0.05;
        }

        for (const w of shockwaves) {
          const wdx = p.x - w.x;
          const wdy = p.y - w.y;
          const wd = Math.hypot(wdx, wdy) || 1;
          if (Math.abs(wd - w.radius) < 30) {
            p.vx += (wdx / wd) * 2.2 * w.life;
            p.vy += (wdy / wd) * 2.2 * w.life;
            p.morph = 1;
          }
        }

        // Dérive douce + amortissement
        p.vx += Math.cos(time * 0.004 + p.y * 0.01) * 0.006;
        p.vy += Math.sin(time * 0.004 + p.x * 0.01) * 0.006;
        p.vx *= 0.955;
        p.vy *= 0.955;
        p.x += p.vx;
        p.y += p.vy;
        p.spin += 0.01 + p.morph * 0.05;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
      }

      // Liens entre particules
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK_DISTANCE * LINK_DISTANCE) continue;
          const alpha = (1 - Math.sqrt(d2) / LINK_DISTANCE) * 0.22;
          ctx.strokeStyle = `rgba(79, 70, 229, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        // Liens vers le curseur
        if (pointer.active) {
          const dc = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (dc < CURSOR_RADIUS * 1.3) {
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dc / (CURSOR_RADIUS * 1.3)) * 0.45})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) drawShape(p, 0.55 + p.morph * 0.35);

      if (running) frameId = requestAnimationFrame(step);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.tx = -9999;
      pointer.ty = -9999;
    };

    const onPointerDown = (e: PointerEvent) => {
      shockwaves.push({ x: e.clientX, y: e.clientY, radius: 4, life: 1 });
      if (shockwaves.length > 6) shockwaves.shift();
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frameId);
      } else if (!reduceMotion && !running) {
        running = true;
        frameId = requestAnimationFrame(step);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      running = false;
      step(); // une seule image statique
    } else {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibility);
      frameId = requestAnimationFrame(step);
    }

    return () => {
      running = false;
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.constellationCanvas} aria-hidden="true" />;
}
