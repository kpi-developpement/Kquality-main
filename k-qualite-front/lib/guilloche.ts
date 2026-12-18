/**
 * Géométrie guilloché (calculée côté serveur, une seule fois) :
 * une courbe r(θ) = R + A·sin(Nθ) ; les copies tournées forment la rosace.
 */
export interface RosetteBand {
  id: string;
  radius: number;
  amplitude: number;
  petals: number;
  copies: number;
}

export function rosettePath(cx: number, cy: number, band: RosetteBand, points = 600): string {
  let d = '';
  for (let i = 0; i <= points; i++) {
    const t = (i / points) * Math.PI * 2;
    const r = band.radius + band.amplitude * Math.sin(band.petals * t);
    const x = cx + r * Math.cos(t);
    const y = cy + r * Math.sin(t);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d}Z`;
}

/** Angles (degrés) des copies d'une bande : réparties sur une période de pétale. */
export function copyAngles(band: RosetteBand): number[] {
  const period = 360 / band.petals;
  return Array.from({ length: band.copies }, (_, k) => +((k * period) / band.copies).toFixed(3));
}

/** Graduations d'un rehaut de montre : 60 traits, un trait long toutes les 5 minutes. */
export function minuteTrack(cx: number, cy: number, outer: number): string {
  let d = '';
  for (let i = 0; i < 60; i++) {
    const t = (i / 60) * Math.PI * 2;
    const inner = outer - (i % 5 === 0 ? 22 : 10);
    d += `M${(cx + inner * Math.cos(t)).toFixed(1)} ${(cy + inner * Math.sin(t)).toFixed(1)}L${(cx + outer * Math.cos(t)).toFixed(1)} ${(cy + outer * Math.sin(t)).toFixed(1)}`;
  }
  return d;
}
