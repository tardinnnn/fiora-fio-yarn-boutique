import { formatBRL } from "./fiora";

export const DELIVERY_OPTIONS = ["Retirada", "Entrega em mãos", "Envio pelos Correios"] as const;

export interface WhatsappLine {
  name: string;
  variant: string;
  quantity: number;
  lineTotal: number;
  productionDays?: string | null;
}

export function formatOrderCode(n: number): string {
  return `FF-${String(n).padStart(4, "0")}`;
}

export function buildWhatsappMessage(o: {
  code: string;
  lines: WhatsappLine[];
  subtotal: number;
  name: string;
  city: string;
  delivery: string;
  notes: string;
}): string {
  const items = o.lines
    .map((l) => {
      const variant = l.variant ? ` (${l.variant})` : "";
      const prazo = l.productionDays ? ` [sob encomenda: ${l.productionDays}]` : "";
      return `• ${l.quantity}x ${l.name}${variant} — ${formatBRL(l.lineTotal)}${prazo}`;
    })
    .join("\n");
  return [
    "Oi, Fiora Fio! 🧶💗 Quero fazer este pedido:",
    "",
    `Pedido #${o.code}`,
    items,
    `Subtotal: ${formatBRL(o.subtotal)}`,
    "",
    `👤 Nome: ${o.name}`,
    `📍 Cidade/Bairro: ${o.city}`,
    `📦 Entrega: ${o.delivery}`,
    `📝 Obs.: ${o.notes || "—"}`,
  ].join("\n");
}

export function whatsappUrl(phone: string, text: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function hasWhatsappConfigured(phone: string | null | undefined): boolean {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export interface CustomRequestMessageInput {
  name: string;
  contact: string;
  reference: string;
  size: string;
  color: string;
  deadline: string;
  imageLink: string;
  notes: string;
}

export function buildCustomRequestMessage(o: CustomRequestMessageInput): string {
  const lines = [
    "Oi, Fiora Fio! 🧶💗 Quero uma peça personalizada:",
    "",
    `👤 Nome: ${o.name}`,
    `💬 Contato: ${o.contact}`,
    `✨ Ideia/personagem: ${o.reference}`,
    o.size ? `📏 Tamanho: ${o.size}` : null,
    o.color ? `🎨 Cores: ${o.color}` : null,
    o.deadline ? `🗓️ Prazo desejado: ${o.deadline}` : null,
    o.imageLink ? `🖼️ Imagem de referência: ${o.imageLink}` : null,
    o.notes ? `📝 Obs.: ${o.notes}` : null,
  ].filter((l): l is string => Boolean(l));
  return lines.join("\n");
}
