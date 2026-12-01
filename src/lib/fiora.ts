export interface ProductOptionChoice {
  label: string;
  delta: number;
}

export interface ProductOptions {
  sizes?: ProductOptionChoice[];
  colors?: ProductOptionChoice[];
  keyring?: number;
}

export interface CollectionItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  emoji: string;
  image_url: string;
  sort_order: number;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  collection_id: string | null;
  category: string;
  price: number;
  promo_price: number | null;
  images: string[];
  availability: "pronta" | "encomenda" | string;
  stock: number;
  production_days: string;
  size_cm: string;
  materials: string;
  options: ProductOptions;
  featured: boolean;
  sold_count: number;
  active: boolean;
}

export interface StoreSettings {
  free_shipping_threshold: number;
  origin_cep: string;
  agenda_open: boolean;
  promo_banner: string;
  whatsapp: string;
}

export interface SelectedVariants {
  size?: string;
  color?: string;
  keyring?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  availability: string;
  stock: number;
  variants: SelectedVariants;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  aguardando_pagamento: "Aguardando pagamento",
  pagamento_confirmado: "Pagamento confirmado",
  em_producao: "Em produção 🧶",
  pronto: "Pronto",
  enviado: "Enviado",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export const ORDER_STATUS_STEPS = [
  "pagamento_confirmado",
  "em_producao",
  "pronto",
  "enviado",
  "entregue",
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  amigurumi: "Amigurumi",
  chaveiro: "Chaveiro",
  bolsa: "Bolsa",
  roupa: "Roupa & Acessório",
  casa: "Casa",
};

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value) || 0);
}

export function getEffectiveBasePrice(product: Pick<ProductItem, "price" | "promo_price">): number {
  return product.promo_price != null && product.promo_price > 0 ? Number(product.promo_price) : Number(product.price);
}

export function computeVariantPrice(product: ProductItem, selected: SelectedVariants): number {
  let total = getEffectiveBasePrice(product);
  const opts = product.options ?? {};
  if (selected.size && opts.sizes) {
    const found = opts.sizes.find((s) => s.label === selected.size);
    if (found) total += Number(found.delta);
  }
  if (selected.color && opts.colors) {
    const found = opts.colors.find((c) => c.label === selected.color);
    if (found) total += Number(found.delta);
  }
  if (selected.keyring && typeof opts.keyring === "number") {
    total += Number(opts.keyring);
  }
  return Math.max(1, Number(total.toFixed(2)));
}

export function formatVariantSummary(v: SelectedVariants): string {
  const parts: string[] = [];
  if (v.size) parts.push(`Tam: ${v.size}`);
  if (v.color) parts.push(`Cor: ${v.color}`);
  if (v.keyring) parts.push("Com argola de chaveiro");
  return parts.join(" • ");
}

export interface ShippingQuote {
  id: string;
  label: string;
  price: number;
  days: string;
}

export function calculateShippingOptions(cep: string, subtotal: number, freeThreshold: number): ShippingQuote[] {
  const clean = cep.replace(/\D/g, "");
  const firstDigit = Number(clean[0] ?? "0");
  const distanceFactor = Math.abs(firstDigit - 1);
  const isFree = subtotal >= freeThreshold;
  const pacPrice = isFree ? 0 : Number((18.9 + distanceFactor * 3.5).toFixed(2));
  const sedexPrice = Number((29.9 + distanceFactor * 5.2).toFixed(2));
  return [
    {
      id: "pac",
      label: isFree ? "Correios PAC (Frete Grátis 🧶)" : "Correios PAC",
      price: pacPrice,
      days: `${5 + Math.min(distanceFactor, 5)} a ${8 + Math.min(distanceFactor, 6)} dias úteis`,
    },
    {
      id: "sedex",
      label: "Correios SEDEX",
      price: sedexPrice,
      days: `${2 + Math.min(distanceFactor, 2)} a ${4 + Math.min(distanceFactor, 3)} dias úteis`,
    },
    {
      id: "retirada",
      label: "Retirada local / entrega em mãos",
      price: 0,
      days: "Combinar pelo WhatsApp após confirmação",
    },
  ];
}