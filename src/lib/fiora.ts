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

/**
 * WhatsApp público da loja (Ana/Bia), usado somente enquanto o banco ainda não
 * tiver um número salvo em Admin → Configurações. O valor do banco tem precedência.
 */
export const FALLBACK_WHATSAPP = "5521982059526";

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

export interface CatalogOverride {
  name: string;
  collectionSlug: string;
  category: string;
}

function genericPiece(n: number): string {
  return `Peça do ateliê nº ${String(n).padStart(2, "0")}`;
}

/**
 * Identificação real das peças (mapeamento fotos → personagens, enviado pela loja).
 * Vale enquanto o nome no banco for o provisório "Peça do ateliê nº NN" (ou o nome
 * antigo das duas peças nomeadas): assim que a Ana renomear no painel, o nome do
 * banco volta a valer e este mapa deixa de se aplicar àquela peça.
 */
export const CATALOG_OVERRIDES_BY_NAME: Record<string, CatalogOverride> = {
  [genericPiece(1)]: { name: "Kuromi", collectionSlug: "fofurinhas", category: "amigurumi" },
  [genericPiece(2)]: { name: "Mario e Luigi", collectionSlug: "games", category: "amigurumi" },
  [genericPiece(3)]: { name: "Banguela", collectionSlug: "animes", category: "amigurumi" },
  [genericPiece(5)]: { name: "Mario", collectionSlug: "games", category: "amigurumi" },
  [genericPiece(7)]: { name: "Squirtle", collectionSlug: "pokemon", category: "amigurumi" },
  [genericPiece(8)]: { name: "Charmander", collectionSlug: "pokemon", category: "amigurumi" },
  [genericPiece(9)]: { name: "Bulbasaur", collectionSlug: "pokemon", category: "amigurumi" },
  [genericPiece(10)]: { name: "Togepi", collectionSlug: "pokemon", category: "amigurumi" },
  [genericPiece(11)]: { name: "Snorlax", collectionSlug: "pokemon", category: "amigurumi" },
  [genericPiece(13)]: {
    name: "Banguela e Fúria da Luz",
    collectionSlug: "animes",
    category: "amigurumi",
  },
  [genericPiece(14)]: { name: "Luigi", collectionSlug: "games", category: "amigurumi" },
  [genericPiece(15)]: {
    name: "Cinnamoroll, Kuromi e Pompompurin",
    collectionSlug: "fofurinhas",
    category: "amigurumi",
  },
  [genericPiece(16)]: { name: "Eevee", collectionSlug: "pokemon", category: "amigurumi" },
  [genericPiece(17)]: { name: "Gomu Gomu no Mi", collectionSlug: "animes", category: "amigurumi" },
  [genericPiece(19)]: { name: "Cinnamoroll", collectionSlug: "fofurinhas", category: "amigurumi" },
  [genericPiece(20)]: {
    name: "Conjunto Miniaturas Pokémon",
    collectionSlug: "pokemon",
    category: "amigurumi",
  },
  [genericPiece(21)]: {
    name: "Ursinho com touca de urso",
    collectionSlug: "fofurinhas",
    category: "amigurumi",
  },
  [genericPiece(22)]: { name: "Pompompurin", collectionSlug: "fofurinhas", category: "amigurumi" },
  [genericPiece(23)]: { name: "Pochita", collectionSlug: "animes", category: "amigurumi" },
  [genericPiece(26)]: { name: "Homem-Aranha", collectionSlug: "games", category: "amigurumi" },
  [genericPiece(27)]: { name: "Hello Kitty", collectionSlug: "fofurinhas", category: "amigurumi" },
  [genericPiece(28)]: {
    name: "Luffy e a Gomu Gomu no Mi",
    collectionSlug: "animes",
    category: "amigurumi",
  },
  [genericPiece(32)]: {
    name: "Hello Kitty e Hello Kitty Bronzeada",
    collectionSlug: "fofurinhas",
    category: "amigurumi",
  },
  [genericPiece(34)]: {
    name: "Homem-Aranha pendurado",
    collectionSlug: "acessorios",
    category: "chaveiro",
  },
  [genericPiece(36)]: {
    name: "Snoopy e Belle",
    collectionSlug: "fofurinhas",
    category: "amigurumi",
  },
};

const NAMED_CATALOG_OVERRIDES: Record<string, { fromName: string; override: CatalogOverride }> = {
  "kirby-rosinha": {
    fromName: "Kirby Rosinha",
    override: { name: "Jigglypuff", collectionSlug: "pokemon", category: "amigurumi" },
  },
  "ursinho-mel": {
    fromName: "Ursinho Mel",
    override: {
      name: "Hello Kitty Bronzeada",
      collectionSlug: "fofurinhas",
      category: "amigurumi",
    },
  },
};

/** Fotos extras da mesma peça: nome no banco da peça principal → nomes das linhas duplicadas. */
export const DUPLICATE_MERGE_BY_KEEPER_NAME: Record<string, string[]> = {
  [genericPiece(10)]: [genericPiece(33)],
  [genericPiece(11)]: [genericPiece(12)],
  [genericPiece(15)]: [genericPiece(18)],
  [genericPiece(23)]: [genericPiece(24), genericPiece(25)],
  [genericPiece(36)]: [genericPiece(37)],
  "Porta-copos Sapinho": [genericPiece(31), genericPiece(35)],
};

const DUPLICATE_ROW_NAMES = new Set(Object.values(DUPLICATE_MERGE_BY_KEEPER_NAME).flat());

export function catalogOverrideFor(
  product: Pick<ProductItem, "name" | "slug">,
): CatalogOverride | undefined {
  const named = NAMED_CATALOG_OVERRIDES[product.slug];
  if (named && product.name === named.fromName) return named.override;
  return CATALOG_OVERRIDES_BY_NAME[product.name];
}

export function getDisplayProductName(product: Pick<ProductItem, "name" | "slug">): string {
  return catalogOverrideFor(product)?.name ?? product.name;
}

export function getDisplayCategory(
  product: Pick<ProductItem, "name" | "slug" | "category">,
): string {
  return catalogOverrideFor(product)?.category ?? product.category;
}

/** Linhas que são segunda foto da mesma peça: não aparecem como anúncio separado. */
export function isDuplicateCatalogRow(product: Pick<ProductItem, "name">): boolean {
  return DUPLICATE_ROW_NAMES.has(product.name);
}

/** Imagens da peça + fotos das suas duplicadas (galeria única, sem repetir URL). */
export function mergeDuplicateImages(
  product: Pick<ProductItem, "name" | "images">,
  allProducts: Pick<ProductItem, "name" | "images">[],
): string[] {
  const dupNames = DUPLICATE_MERGE_BY_KEEPER_NAME[product.name] ?? [];
  const merged = [...(product.images ?? [])];
  for (const dupName of dupNames) {
    const dup = allProducts.find((p) => p.name === dupName);
    for (const img of dup?.images ?? []) {
      if (!merged.includes(img)) merged.push(img);
    }
  }
  return merged;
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
