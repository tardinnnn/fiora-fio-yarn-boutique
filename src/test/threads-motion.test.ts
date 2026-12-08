import { describe, expect, it } from "vitest";
import {
  THREADS,
  springStep,
  tiltOffset,
  orientationTilt,
  pointerForce,
  waveAt,
  scrollEnergy,
  visiblePoints,
} from "@/components/threads/motion";
const wave = { y: 30, a: 10, f: 0.002, f2: 0.005, s: 0.3, ph: 1, d: 0 };
describe("fios do protótipo", () => {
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
  it("inclina os fios no sentido oposto, com amplitude total de 90px", () => {
    expect(tiltOffset(1, 100, 100)).toBe(-45);
    expect(tiltOffset(1, 0, 100)).toBe(45);
    expect(tiltOffset(-1, 100, 100)).toBe(45);
  });
  it("usa beta em telas giradas e limita a inclinação a 30 graus", () => {
    expect(orientationTilt(60, 15, 0)).toBe(1);
    expect(orientationTilt(0, 15, 90)).toBe(0.5);
    expect(orientationTilt(0, 15, 270)).toBe(-0.5);
    expect(orientationTilt(0, 15, -90)).toBe(-0.5);
  });
  it("limita a densidade a 2 e a entrada a 1.8 segundos", () => {
    expect(THREADS.maxDpr).toBe(2);
    expect(THREADS.entranceMs).toBe(1800);
    expect(visiblePoints(100, 0, 0)).toBe(0);
    expect(visiblePoints(100, 900, 0.35)).toBe(45);
    expect(visiblePoints(100, 1800, 0.35)).toBe(100);
  });
  it("usa empurrão de 46px, mais 1.2 por velocidade até 40", () => {
    expect(pointerForce(0, 0, 0, 0, 130, 0)).toBe(46);
    expect(pointerForce(0, 0, 0, 0, 130, 40)).toBe(94);
    expect(pointerForce(0, 0, 0, 0, 130, 80)).toBe(94);
  });
  it("agita os fios com energia de rolagem limitada a 2.5", () => {
    expect(scrollEnergy(0, 100)).toBe(1.2);
    expect(scrollEnergy(1, -1000)).toBe(2.5);
    expect(waveAt(100, 1, wave, 1) - wave.y).toBeCloseTo((waveAt(100, 1, wave, 0) - wave.y) * 1.9);
  });
});
