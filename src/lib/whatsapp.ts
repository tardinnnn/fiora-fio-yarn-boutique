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
