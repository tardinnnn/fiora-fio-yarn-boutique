import { describe, expect, it } from "vitest";
import { actAt, bandAt, bloomAt, CROSS_P, headerVisible, railT, RAIL_CROSS_T, fogColorAt, BLOOM_PEAK } from "@/components/novelo/timeline";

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
  it("bloom sobe para 1.5 ao atravessar", () => {
    expect(bloomAt(CROSS_P)).toBeCloseTo(BLOOM_PEAK, 5);
    expect(bloomAt(0.3)).toBeCloseTo(0.6, 5);
  });
  it("neblina vai do escuro quente ao creme", () => {
    expect(fogColorAt(0)[0]).toBeCloseTo(0x1a / 255, 3);
    expect(fogColorAt(0.8)[0]).toBeCloseTo(0xf4 / 255, 3);
  });
  it("header só aparece no ato 5 e a faixa cobre o canvas no fim", () => {
    expect(headerVisible(0.85)).toBe(false);
    expect(headerVisible(0.92)).toBe(true);
    expect(bandAt(1)).toBe(1);
    expect(bandAt(0.85)).toBe(0);
  });
});
