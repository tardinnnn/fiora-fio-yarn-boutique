import { describe, it, expect } from "vitest";
import {
  buildContactWhatsappMessage,
  buildCustomRequestMessage,
  buildWhatsappMessage,
  formatOrderCode,
  hasWhatsappConfigured,
  whatsappUrl,
} from "@/lib/whatsapp";

describe("pedido pelo WhatsApp", () => {
  it("gera código curto FF-0042", () => {
    expect(formatOrderCode(42)).toBe("FF-0042");
  });
  it("monta a mensagem no formato combinado", () => {
    const msg = buildWhatsappMessage({
      code: "FF-0042",
      lines: [
        { name: "Bolsa Lua & Estrela", variant: "Grande", quantity: 1, lineTotal: 169.9 },
        { name: "Chaveiro Sapinho", variant: "", quantity: 2, lineTotal: 59.8 },
      ],
      subtotal: 229.7,
      name: "Bia",
      city: "Centro",
      delivery: "Retirada",
      notes: "",
    });
    expect(msg).toContain("Pedido #FF-0042");
    expect(msg).toMatch(/• 1x Bolsa Lua & Estrela \(Grande\) — R\$\s169,90/);
    expect(msg).toMatch(/Subtotal: R\$\s229,70/);
  });
  it("mostra o prazo de itens sob encomenda", () => {
    const msg = buildWhatsappMessage({
      code: "FF-0001",
      lines: [
        {
          name: "Totoro",
          variant: "",
          quantity: 1,
          lineTotal: 10,
          productionDays: "5 a 7 dias úteis",
        },
      ],
      subtotal: 10,
      name: "a",
      city: "b",
      delivery: "Retirada",
      notes: "",
    });
    expect(msg).toContain("sob encomenda: 5 a 7 dias úteis");
  });
  it("codifica o texto no link", () => {
    expect(whatsappUrl("+55 11 9", "Oi & tchau")).toBe("https://wa.me/55119?text=Oi%20%26%20tchau");
  });
  it("detecta WhatsApp não configurado (vazio/curto)", () => {
    expect(hasWhatsappConfigured("")).toBe(false);
    expect(hasWhatsappConfigured("55119")).toBe(false);
    expect(hasWhatsappConfigured("(11) 98765-4321")).toBe(true);
  });
  it("monta a mensagem de contato com as respostas do questionário", () => {
    const msg = buildContactWhatsappMessage({
      name: "Bia",
      intent: "encomenda",
      interest: "Hello Kitty de vestido rosa",
      deadline: "Em até 15 dias",
      city: "Curitiba",
    });
    expect(msg).toContain("Pedir uma encomenda personalizada");
    expect(msg).toContain("Hello Kitty de vestido rosa");
    expect(msg).toContain("Em até 15 dias");
    expect(msg).toContain("Curitiba");
  });

  it("omite campos vazios do questionário de contato", () => {
    const msg = buildContactWhatsappMessage({
      name: "Bia",
      intent: "comprar",
      interest: "",
      deadline: "",
      city: "",
    });
    expect(msg).toContain("Comprar uma peça da loja");
    expect(msg).not.toContain("interesse");
    expect(msg).not.toContain("Prazo");
  });

  it("monta a mensagem de encomenda personalizada com o link da referência", () => {
    const msg = buildCustomRequestMessage({
      name: "Bia",
      contact: "@bia",
      reference: "Amigurumi do Pikachu",
      size: "12 cm",
      color: "Amarelo",
      deadline: "20/12",
      imageLink: "https://exemplo.com/foto.jpg",
      notes: "é presente",
    });
    expect(msg).toContain("Amigurumi do Pikachu");
    expect(msg).toContain("https://exemplo.com/foto.jpg");
    expect(msg).toContain("é presente");
  });
});
