// Pure scroll-timeline rules for the "Dentro do Novelo" intro (no React / three imports).

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Progress of v inside [a, b], clamped to 0..1. */
export const range = (a: number, b: number, v: number) => clamp01((v - a) / (b - a));

export const ACTS = [
  { id: 1, start: 0, end: 0.15 },
  { id: 2, start: 0.15, end: 0.45 },
  { id: 3, start: 0.45, end: 0.7 },
  { id: 4, start: 0.7, end: 0.9 },
  { id: 5, start: 0.9, end: 1 },
] as const;

export function actAt(p: number): number {
  const v = clamp01(p);
  for (const a of ACTS) if (v < a.end) return a.id;
  return 5;
}

/** Rail parameter where the camera crosses through the crochet loop. */
export const RAIL_CROSS_T = 0.75;
/** Scroll progress at which the camera passes through the loop. */
export const CROSS_P = 0.62;

/**
 * Maps scroll progress (0..1) to the camera position on the rail (0..1).
 * Act 1 almost still, act 2 accelerates (ease-in), act 3 decelerates to the loop
 * and crosses it, act 4 pulls back a little.
 */
export function railT(p: number): number {
  const v = clamp01(p);
  if (v < 0.15) return lerp(0, 0.03, v / 0.15);
  if (v < 0.45) {
    const k = (v - 0.15) / 0.3;
    return lerp(0.03, 0.6, k * k);
  }
  if (v < CROSS_P) {
    const k = (v - 0.45) / (CROSS_P - 0.45);
    return lerp(0.6, RAIL_CROSS_T, 1 - (1 - k) * (1 - k));
  }
  if (v < 0.7) return lerp(RAIL_CROSS_T, 0.86, range(CROSS_P, 0.7, v));
  // Act 4+: camera recua (pulls back) while the amigurumi forms ahead.
  return lerp(0.86, 0.835, smoothstep(0.7, 0.9, v));
}

/** Shared illustration budgets and motion limits (no renderer dependencies). */
export const TUNNEL_COUNT = 56;
export const MAGIC_COUNT = 200;
export const MAX_ROLL_DEGREES = 4;
export const SPRING_STIFFNESS = 32;
export const SPRING_DAMPING = 7;
/** Smooth transition between the four pastel skies; colors come from CSS tokens. */
export function skyAt(p: number) {
  if (p < 0.19) return { from: 0, to: 1, mix: smoothstep(0.11, 0.19, p) };
  if (p < 0.49) return { from: 1, to: 2, mix: smoothstep(0.40, 0.49, p) };
  return { from: 2, to: 3, mix: smoothstep(0.57, 0.66, p) };
}
/** Stable, gently underdamped cursor response. */
export function springStep(value: number, velocity: number, target: number, delta: number) {
  const dt = Math.min(delta, 0.05);
  const nextVelocity = velocity + ((target - value) * SPRING_STIFFNESS - velocity * SPRING_DAMPING) * dt;
  return { value: value + nextVelocity * dt, velocity: nextVelocity };
}

/** 0 = flat crochet mesh, 1 = round amigurumi. */
export const morphAt = (p: number) => smoothstep(0.7, 0.84, p);
/** 0..1 how much of the logo thread has been drawn. */
export const logoDrawAt = (p: number) => range(0.74, 0.88, p);
/** 0 = band below the screen, 1 = band covers the canvas. */
export const bandAt = (p: number) => smoothstep(0.9, 0.99, p);
/** Header is hidden through acts 1-4. */
export const headerVisible = (p: number) => p >= 0.9;
/** Opacity of the canvas-level hint UI (scroll cue). */
export const scrollCueAt = (p: number) => 1 - smoothstep(0.01, 0.06, p);

export type TextBeat = { start: number; end: number; text: string };
export const BEATS: TextBeat[] = [
  { start: 0.01, end: 0.15, text: "Era só um fio…" },
  { start: 0.17, end: 0.44, text: "…que virou ponto…" },
  { start: 0.47, end: 0.7, text: "…que virou carinho." },
];

/** Reveal (0..1) of letter i of n for local beat progress lp. */
export function letterReveal(lp: number, i: number, n: number): number {
  // Letters finish entering by 45% of the beat.
  const head = (clamp01(lp) / 0.45) * (n + 4);
  return clamp01((head - i) / 4);
}
/** Whole-beat opacity: fades out at the end of its window. */
export const beatFade = (lp: number) => 1 - smoothstep(0.82, 1, lp);

/** Frame-rate independent damping toward the scroll target (scrub ≈ 1.2s). */
export const SCRUB_K = 3.2;
export function damp(current: number, target: number, dt: number, k = SCRUB_K): number {
  return lerp(target, current, Math.exp(-k * Math.min(dt, 0.1)));
}
