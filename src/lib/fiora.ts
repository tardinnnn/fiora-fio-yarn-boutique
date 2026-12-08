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
  created_at?: string;
}

export interface StoreSettings {
  free_shipping_threshold: number;
  agenda_open: boolean;
  promo_banner: string;
  whatsapp: string;
}

/** Configurações públicas vindas do servidor (sem origin_cep). `ready` só vira true após a leitura responder. */
export interface PublicStoreSettings extends StoreSettings {
  ready: boolean;
}

export interface SelectedVariants {
  size?: string | undefined;
  color?: string | undefined;
  keyring?: boolean | undefined;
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
  productionDays?: string | undefined;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  enviado_whatsapp: "Novo",
  aguardando_pagamento: "Combinado",
  pagamento_confirmado: "Pago",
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
  return product.promo_price != null && product.promo_price > 0
    ? Number(product.promo_price)
    : Number(product.price);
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

/** Comparação sem caixa/acentos para busca ("peca" encontra "Peça"). */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
