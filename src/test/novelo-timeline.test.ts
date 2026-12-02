import { describe, expect, it } from "vitest";
import { actAt, bandAt, CROSS_P, headerVisible, railT, RAIL_CROSS_T, TUNNEL_COUNT, MAGIC_COUNT, MAX_ROLL_DEGREES, springStep } from "@/components/novelo/timeline";

describe("roteiro Dentro do Novelo", () => {
  it("divide o scroll nos 5 atos", () => {
    expect(actAt(0.1)).toBe(1);
    expect(actAt(0.3)).toBe(2);
    expect(actAt(0.5)).toBe(3);
    expect(actAt(0.8)).toBe(4);
    expect(actAt(0.95)).toBe(5);
  });
  it("câmera quase parada no ato 1 e atravessa a laçada no ato 3", () => {
    expect(railT(0.15)).toBeLessThan(0.05);
    expect(railT(CROSS_P)).toBeCloseTo(RAIL_CROSS_T, 5);
    expect(railT(0.9)).toBeLessThan(railT(0.7)); // recua no ato 4
  });
  it("limita o túnel a 56 fios e as partículas a 200", () => {
    expect(TUNNEL_COUNT).toBe(56);
    expect(MAGIC_COUNT).toBe(200);
  });
  it("limita o roll da câmera a quatro graus", () => {
    expect(MAX_ROLL_DEGREES).toBe(4);
  });
  it("o afastamento elástico retorna e estabiliza sem explodir", () => {
    let value = 0, velocity = 0, peak = 0;
    for (let i = 0; i < 180; i++) {
      const next = springStep(value, velocity, i < 60 ? 1 : 0, 1 / 60);
      value = next.value; velocity = next.velocity; peak = Math.max(peak, value);
    }
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.2);
    expect(Math.abs(value)).toBeLessThan(0.01);
  });
  it("header só aparece no ato 5 e a faixa cobre o canvas no fim", () => {
    expect(headerVisible(0.85)).toBe(false);
    expect(headerVisible(0.92)).toBe(true);
    expect(bandAt(1)).toBe(1);
    expect(bandAt(0.85)).toBe(0);
  });
});
