import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { ProductItem, SelectedVariants } from "@/lib/fiora";
import {
  DUPLICATE_MERGE_BY_KEEPER_NAME,
  formatBRL,
  computeVariantPrice,
  getDisplayCategory,
  getDisplayProductName,
  getEffectiveBasePrice,
  isDuplicateCatalogRow,
  mergeDuplicateImages,
} from "@/lib/fiora";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductCard } from "@/components/ProductCard";

const SITE_URL = "https://fiora-fio-yarn-boutique.lovable.app";

export const Route = createFileRoute("/produto/$slug")({
  loader: async ({ params }) => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("slug", params.slug)
      .maybeSingle();
    if (!data) return null;
    const base = data as unknown as ProductItem;
    // Nome/categoria reais de exibição + galeria única juntando as fotos duplicadas da mesma peça.
    let images = base.images ?? [];
    const dupNames = DUPLICATE_MERGE_BY_KEEPER_NAME[base.name];
    if (dupNames?.length) {
      const { data: dupRows } = await supabase
        .from("products")
        .select("name,images")
        .in("name", dupNames);
      images = mergeDuplicateImages(
        base,
        (dupRows ?? []) as unknown as Pick<ProductItem, "name" | "images">[],
      );
    }
    return {
      ...base,
      name: getDisplayProductName(base),
      category: getDisplayCategory(base),
      images,
    } satisfies ProductItem;
  },
  head: ({ loaderData }) => {
    const p = loaderData;
    const title = p ? `${p.name} — Fiora Fio` : "Produto — Fiora Fio";
    const description = p
      ? p.description?.trim().slice(0, 160) ||
        `Amigurumi de crochê feito à mão pela Ana — ${p.name}, ponto por ponto 💗`
      : "Detalhes do produto artesanal de crochê da Fiora Fio.";
    const image = p?.images?.[0];
    const price = p ? getEffectiveBasePrice(p) : null;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(image ? [{ property: "og:image", content: image }] : []),
        { name: "twitter:card", content: "summary_large_image" },
        ...(image ? [{ name: "twitter:image", content: image }] : []),
      ],
      scripts: p
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: p.name,
                description,
                image: p.images ?? [],
                brand: { "@type": "Brand", name: "Fiora Fio" },
                offers: {
                  "@type": "Offer",
                  url: `${SITE_URL}/produto/${p.slug}`,
                  priceCurrency: "BRL",
                  price: price != null ? price.toFixed(2) : undefined,
                  availability:
                    p.availability === "pronta"
                      ? p.stock > 0
                        ? "https://schema.org/InStock"
                        : "https://schema.org/OutOfStock"
                      : "https://schema.org/PreOrder",
                },
              }),
            },
          ]
        : [],
    };
  },
  component: ProdutoPage,
});

function ProdutoPage() {
  const product = Route.useLoaderData();
  const { addItem, settings } = useCart();
  const [activeImg, setActiveImg] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [variants, setVariants] = useState<SelectedVariants>({});
  const [qty, setQty] = useState(1);

  const { data: related = [] } = useQuery({
    queryKey: ["related", product?.collection_id],
    enabled: Boolean(product?.collection_id),
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("collection_id", product!.collection_id!)
        .neq("id", product!.id)
        .eq("active", true)
        .limit(4);
      return ((data ?? []) as unknown as ProductItem[]).filter((p) => !isDuplicateCatalogRow(p));
    },
  });

  if (!product) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-bold">Produto não encontrado</p>
        <Button asChild className="mt-4">
          <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }}>
            Voltar para a loja
          </Link>
        </Button>
      </div>
    );
  }

  const price = computeVariantPrice(product, variants);
  const isCustomClosed =
    product.availability === "encomenda" && (!settings.ready || !settings.agenda_open);
  const isOutOfStock = product.availability === "pronta" && product.stock <= 0;
  const maxQty = product.availability === "pronta" ? Math.max(1, product.stock || 1) : 99;
  const needsSize = Boolean(product.options?.sizes?.length);
  const needsColor = Boolean(product.options?.colors?.length);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (needsSize && !variants.size) {
      toast.error("Escolha o tamanho da peça 💗");
      return;
    }
    if (needsColor && !variants.color) {
      toast.error("Escolha a cor da peça 💗");
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    addItem(product, Math.min(qty, maxQty), variants, {
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
    toast.success(`${product.name} adicionado ao carrinho! 🧶`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 md:px-6 md:pb-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl border bg-card">
            {(product.images[activeImg] ?? product.images[0]) ? (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Reduzir foto" : "Ampliar foto"}
                aria-pressed={zoomed}
                className="block w-full cursor-zoom-in"
              >
                <img
                  src={product.images[activeImg] ?? product.images[0]}
                  alt={product.name}
                  width={1000}
                  height={1000}
                  fetchPriority="high"
                  decoding="async"
                  className={`aspect-square w-full object-cover transition-transform duration-300 ${zoomed ? "scale-150" : "hover:scale-105"}`}
                />
              </button>
            ) : (
              <span
                className="flex aspect-square w-full items-center justify-center text-8xl"
                role="img"
                aria-label={product.name}
              >
                🧶
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  aria-label={`Foto ${i + 1} de ${product.name}`}
                  aria-current={activeImg === i}
                  onClick={() => {
                    setActiveImg(i);
                    setZoomed(false);
                  }}
                  className={`h-16 w-16 overflow-hidden rounded-xl border-2 ${
                    activeImg === i ? "border-terracotta" : "border-transparent"
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    width={160}
                    height={160}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                product.availability === "pronta"
                  ? "bg-sage text-primary-foreground"
                  : "bg-blush text-chocolate"
              }`}
            >
              {product.availability === "pronta"
                ? `Pronta entrega (${product.stock} em estoque) • Envio em até 2 dias úteis`
                : `Sob encomenda • Produção: ${product.production_days} + envio`}
            </span>
          </div>

          <h1 className="mt-3 font-script text-4xl font-bold text-foreground md:text-5xl">
            {product.name}
          </h1>
          <p className="mt-2 text-3xl font-extrabold text-terracotta">{formatBRL(price)}</p>
          <p className="mt-4 text-sm leading-relaxed text-foreground/85">{product.description}</p>
          <div className="mt-4 space-y-1 text-xs text-muted-foreground">
            {product.size_cm && <p>📏 Tamanho aproximado: {product.size_cm}</p>}
            {product.materials && <p>🧶 Materiais: {product.materials}</p>}
          </div>

          {/* Variations */}
          <div className="mt-6 space-y-4">
            {product.options?.sizes && product.options.sizes.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase">Tamanho</p>
                <div className="flex flex-wrap gap-2">
                  {product.options.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      aria-pressed={variants.size === s.label}
                      onClick={() => setVariants((v) => ({ ...v, size: s.label }))}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold ${
                        variants.size === s.label
                          ? "border-terracotta bg-terracotta text-primary-foreground"
                          : "bg-card"
                      }`}
                    >
                      {s.label}{" "}
                      {s.delta !== 0 ? `(${s.delta > 0 ? "+" : ""}${formatBRL(s.delta)})` : ""}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.options?.colors && product.options.colors.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase">Cor</p>
                <div className="flex flex-wrap gap-2">
                  {product.options.colors.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      aria-pressed={variants.color === c.label}
                      onClick={() => setVariants((v) => ({ ...v, color: c.label }))}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold ${
                        variants.color === c.label
                          ? "border-terracotta bg-terracotta text-primary-foreground"
                          : "bg-card"
                      }`}
                    >
                      {c.label}{" "}
                      {c.delta !== 0 ? `(${c.delta > 0 ? "+" : ""}${formatBRL(c.delta)})` : ""}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {typeof product.options?.keyring === "number" && (
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(variants.keyring)}
                  onChange={(e) => setVariants((v) => ({ ...v, keyring: e.target.checked }))}
                  className="accent-terracotta"
                />
                Com argola de chaveiro{" "}
                {product.options.keyring > 0
                  ? `(+${formatBRL(product.options.keyring)})`
                  : "(Grátis)"}
              </label>
            )}
          </div>

          {/* Qty + Add */}
          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border bg-card">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2 font-bold"
              >
                -
              </button>
              <span className="px-3 text-sm font-bold" aria-label={`Quantidade ${qty}`}>
                {qty}
              </span>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                disabled={qty >= maxQty}
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                className="px-3 py-2 font-bold disabled:opacity-40"
              >
                +
              </button>
            </div>
            <Button
              size="lg"
              className="flex-1 rounded-full"
              disabled={isCustomClosed || isOutOfStock}
              onClick={handleAdd}
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              {isCustomClosed
                ? "Encomendas fechadas no momento"
                : isOutOfStock
                  ? "Esgotado"
                  : "Adicionar ao carrinho"}
            </Button>
          </div>

          <p className="mt-6 rounded-2xl bg-secondary/60 p-4 text-xs">
            O frete e o pagamento (Pix) são combinados no WhatsApp 💬 — ao finalizar a cestinha, a
            Ana confirma valores e prazo com você.
          </p>

          {/* Accordions */}
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="cuidados">
              <AccordionTrigger>Cuidados com seu amigurumi</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Lavar à mão em água fria ou morna com sabão neutro. Não torcer, não usar alvejante e
                secar sempre à sombra sobre uma superfície plana.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="trocas">
              <AccordionTrigger>Política de trocas</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Peças a pronta entrega podem ser trocadas em até 7 dias após o recebimento. Peças
                personalizadas não têm troca, exceto em caso de defeito.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-script text-3xl font-bold text-terracotta">Você também vai amar</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}

      {/* Fixed mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 p-3 backdrop-blur-md md:hidden">
        <Button
          className="w-full rounded-full"
          disabled={isCustomClosed || isOutOfStock}
          onClick={handleAdd}
        >
          <ShoppingBag className="mr-2 h-4 w-4" />
          {isCustomClosed
            ? "Encomendas fechadas no momento"
            : isOutOfStock
              ? "Esgotado"
              : `${formatBRL(price * Math.min(qty, maxQty))} • Adicionar ao carrinho`}
        </Button>
      </div>
    </div>
  );
}
