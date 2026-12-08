import { describe, it, expect } from "vitest";
import {
  FALLBACK_WHATSAPP,
  ORDER_STATUS_LABELS,
  catalogOverrideFor,
  getDisplayProductName,
  isDuplicateCatalogRow,
  mergeDuplicateImages,
  normalizeText,
} from "@/lib/fiora";

describe("normalizeText", () => {
  it("ignora caixa e acentos na busca", () => {
    expect(normalizeText("Peça do Ateliê")).toBe("peca do atelie");
    expect(normalizeText("peca").includes(normalizeText("Peça"))).toBe(true);
  });
});

describe("catálogo identificado (fotos → personagens)", () => {
  it("nomeia as peças do ateliê pelo mapeamento enviado pela loja", () => {
    expect(getDisplayProductName({ name: "Peça do ateliê nº 07", slug: "atelie-07" })).toBe(
      "Squirtle",
    );
    expect(
      catalogOverrideFor({ name: "Peça do ateliê nº 07", slug: "atelie-07" })?.collectionSlug,
    ).toBe("pokemon");
    expect(getDisplayProductName({ name: "Peça do ateliê nº 22", slug: "atelie-22" })).toBe(
      "Pompompurin",
    );
    expect(getDisplayProductName({ name: "Peça do ateliê nº 14", slug: "atelie-14" })).toBe(
      "Luigi",
    );
  });

  it("corrige os nomes antigos das peças nomeadas só enquanto o nome antigo estiver no banco", () => {
    expect(getDisplayProductName({ name: "Kirby Rosinha", slug: "kirby-rosinha" })).toBe(
      "Jigglypuff",
    );
    expect(getDisplayProductName({ name: "Ursinho Mel", slug: "ursinho-mel" })).toBe(
      "Hello Kitty Bronzeada",
    );
    expect(getDisplayProductName({ name: "Minha Jigglypuff", slug: "kirby-rosinha" })).toBe(
      "Minha Jigglypuff",
    );
  });

  it("marca duplicatas (2ª foto da mesma peça) e mescla as galerias", () => {
    expect(isDuplicateCatalogRow({ name: "Peça do ateliê nº 33" })).toBe(true);
    expect(isDuplicateCatalogRow({ name: "Peça do ateliê nº 10" })).toBe(false);
    const merged = mergeDuplicateImages({ name: "Peça do ateliê nº 23", images: ["a.webp"] }, [
      { name: "Peça do ateliê nº 24", images: ["b.webp"] },
      { name: "Peça do ateliê nº 25", images: ["c.webp", "a.webp"] },
    ]);
    expect(merged).toEqual(["a.webp", "b.webp", "c.webp"]);
  });

  it("WhatsApp público de fallback tem formato válido (DDI+DDD+número)", () => {
    expect(FALLBACK_WHATSAPP).toMatch(/^\d{12,13}$/);
  });
});

describe("ORDER_STATUS_LABELS", () => {
  it("tem rótulo para todos os status do banco", () => {
    for (const status of [
      "enviado_whatsapp",
      "aguardando_pagamento",
      "pagamento_confirmado",
      "em_producao",
      "pronto",
      "enviado",
      "entregue",
      "cancelado",
    ]) {
      expect(ORDER_STATUS_LABELS[status]).toBeTruthy();
    }
  });
});
