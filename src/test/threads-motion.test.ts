import { describe, expect, it } from "vitest";
import { THREADS, springStep, tiltOffset, pointerForce, waveAt } from "@/components/threads/motion";

describe("fios editoriais", () => {
  it("usa espaçamento de 30px no computador e 24px no celular", () => {
    expect(THREADS.spacing).toBe(30);
    expect(THREADS.mobileSpacing).toBe(24);
  });
  it("usa raio de afastamento de 130px e 90px", () => {
    expect(pointerForce(130, 0, 0, 0, THREADS.radius, 0)).toBe(0);
    expect(pointerForce(90, 0, 0, 0, THREADS.mobileRadius, 0)).toBe(0);
    expect(pointerForce(89, 0, 0, 0, THREADS.mobileRadius, 0)).toBeGreaterThan(0);
  });
  it("aplica a mola 0.09 e o amortecimento 0.84", () => {
    expect(springStep(0, 0, 100)).toEqual({ offset: 7.56, velocity: 7.56 });
    let state = { offset: 100, velocity: 0 };
    for (let i = 0; i < 180; i++) state = springStep(state.offset, state.velocity, 0);
    expect(Math.abs(state.offset)).toBeLessThan(0.001);
  });
  it("inclina os fios no sentido oposto ao aparelho", () => {
    expect(tiltOffset(20)).toBe(-20);
    expect(tiltOffset(-20)).toBe(20);
  });
  it("limita a densidade a 2 e a entrada a 1.8 segundos", () => {
    expect(THREADS.maxDpr).toBe(2);
    expect(THREADS.entranceMs).toBe(1800);
  });
  it("movimento rápido afasta mais e energia aumenta as ondas", () => {
    expect(pointerForce(10, 20, 0, 0, 130, 30)).toBeGreaterThan(pointerForce(10, 20, 0, 0, 130, 0));
    expect(Math.abs(waveAt(100, 1, 2, 1))).toBeGreaterThan(Math.abs(waveAt(100, 1, 2, 0)));
  });
});