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

export const CONTACT_INTENTS = [
  { value: "comprar", label: "Comprar uma peça da loja" },
  { value: "encomenda", label: "Pedir uma encomenda personalizada" },
  { value: "pedido", label: "Dúvida sobre um pedido já feito" },
  { value: "outro", label: "Outro assunto" },
] as const;

export type ContactIntent = (typeof CONTACT_INTENTS)[number]["value"];

export const CONTACT_DEADLINES = [
  "O quanto antes",
  "Em até 15 dias",
  "Tenho uma data específica",
  "Sem pressa",
] as const;

export interface ContactMessageInput {
  name: string;
  intent: ContactIntent;
  interest: string;
  deadline: string;
  city: string;
}

/** Mensagem do botão de contato: chega para a Ana já com as respostas do mini-questionário. */
export function buildContactWhatsappMessage(o: ContactMessageInput): string {
  const intentLabel = CONTACT_INTENTS.find((i) => i.value === o.intent)?.label ?? o.intent;
  const lines = [
    "Oi Ana! Vim pelo site da Fiora Fio 🧶💗",
    "",
    `💬 Quero falar sobre: ${intentLabel}`,
    `👤 Nome: ${o.name}`,
    o.interest ? `🎀 Peça/personagem de interesse: ${o.interest}` : null,
    o.deadline ? `🗓️ Prazo: ${o.deadline}` : null,
    o.city ? `📍 Cidade: ${o.city}` : null,
  ].filter((l): l is string => Boolean(l));
  return lines.join("\n");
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
