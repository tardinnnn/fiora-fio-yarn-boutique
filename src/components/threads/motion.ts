// Browser-independent rules for the editorial canvas, in CSS pixels at 60 Hz.
export const THREADS = {
  spacing: 30,
  mobileSpacing: 24,
  radius: 130,
  mobileRadius: 90,
  stiffness: 0.09,
  damping: 0.84,
  tiltDirection: -1,
  maxDpr: 2,
  entranceMs: 1800,
} as const;

export function springStep(offset: number, velocity: number, target: number) {
  const v = (velocity + (target - offset) * THREADS.stiffness) * THREADS.damping;
  return { offset: offset + v, velocity: v };
}

export function tiltOffset(gamma: number) {
  return Math.max(-45, Math.min(45, gamma)) * THREADS.tiltDirection;
}

export function pointerForce(x: number, y: number, px: number, py: number, radius: number, speed: number) {
  const dy = y - py;
  const distance = Math.hypot(x - px, dy);
  if (distance >= radius) return 0;
  const falloff = (1 - distance / radius) ** 2;
  return (dy < 0 ? -1 : 1) * falloff * radius * (0.55 + Math.min(speed, 45) * 0.025);
}

export function waveAt(x: number, time: number, index: number, energy: number) {
  const amplitude = 4 + index % 5 * 1.7;
  const phase = index * 1.73;
  return (Math.sin(x * (0.004 + index % 3 * 0.0006) + time * (0.36 + index % 4 * 0.06) + phase) * amplitude
    + Math.sin(x * (0.009 + index % 4 * 0.0004) - time * (0.22 + index % 3 * 0.05) + phase * 0.7) * amplitude * 0.45) * (1 + energy * 2);
}