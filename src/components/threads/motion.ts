// The supplied prototype's equations; all random construction happens after hydration.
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
export type Wave = {
  y: number;
  a: number;
  f: number;
  f2: number;
  s: number;
  ph: number;
  d: number;
};
export function springStep(offset: number, velocity: number, target: number) {
  const v = (velocity + (target - offset) * THREADS.stiffness) * THREADS.damping;
  return { offset: offset + v, velocity: v };
}
export function orientationTilt(gamma: number, beta: number | null, angle: number) {
  const value =
    angle === 90 ? (beta ?? gamma) : angle === 270 || angle === -90 ? -(beta ?? gamma) : gamma;
  return Math.max(-1, Math.min(1, value / 30));
}
export function tiltOffset(tilt: number, x: number, width: number) {
  return THREADS.tiltDirection * tilt * (x / Math.max(1, width) - 0.5) * 90;
}
export function pointerForce(
  x: number,
  y: number,
  px: number,
  py: number,
  radius: number,
  speed: number,
) {
  const dy = y - py,
    distance = Math.hypot(x - px, dy);
  if (distance >= radius) return 0;
  const k = 1 - distance / radius;
  return Math.sign(dy || 1) * k * k * (46 + Math.min(speed, 40) * 1.2);
}
export function waveAt(x: number, time: number, line: Wave, energy: number, reduced = false) {
  const amp = (reduced ? 0.4 : 1) * (1 + energy * 0.9),
    tm = reduced ? 0.3 : 1;
  return (
    line.y +
    Math.sin(x * line.f + time * line.s * tm + line.ph) * line.a * amp +
    Math.sin(x * line.f2 - time * line.s * 0.7 * tm + line.ph * 2) * line.a * 0.35 * amp
  );
}
export function scrollEnergy(energy: number, distance: number) {
  return Math.min(2.5, energy + Math.abs(distance) * 0.012);
}
export function visiblePoints(length: number, elapsed: number, delay: number) {
  const intro = Math.min(1, elapsed / THREADS.entranceMs);
  return Math.floor(Math.min(length, Math.max(0, intro * 1.6 - delay) * length));
}
