import { describe, it, expect } from "vitest";
import { ORDER_STATUS_LABELS, normalizeText } from "@/lib/fiora";

describe("normalizeText", () => {
  it("ignora caixa e acentos na busca", () => {
    expect(normalizeText("Peça do Ateliê")).toBe("peca do atelie");
    expect(normalizeText("peca").includes(normalizeText("Peça"))).toBe(true);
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
