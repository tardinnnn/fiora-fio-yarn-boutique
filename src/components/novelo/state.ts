// Per-frame intro state shared by the DOM overlay loop and the 3D scene (never React state).
export const introState = {
  /** Raw scroll progress of the pinned hero (0..1). */
  target: 0,
  /** Damped progress (scrub) that drives everything. */
  current: 0,
  /** Pointer / gyroscope in -1..1. */
  mx: 0,
  my: 0,
  hasPointer: false,
};

// Dev-only hook for scripted checks of the scroll timeline.
if (import.meta.env.DEV && typeof window !== "undefined") {
  (window as unknown as { __novelo: typeof introState }).__novelo = introState;
}
