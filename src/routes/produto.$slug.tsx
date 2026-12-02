import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ShoppingBag, Truck, Heart } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { ProductItem, SelectedVariants } from "@/lib/fiora";
import { formatBRL, computeVariantPrice, calculateShippingOptions } from "@/lib/fiora";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductCard } from "@/components/ProductCard";

export const Route = createFileRoute("/produto/$slug")({
  head: () => ({
    meta: [
      { title: "Produto — Fiora Fio" },
      { name: "description", content: "Detalhes do produto artesanal de crochê da Fiora Fio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Produto — Fiora Fio" },
      { property: "og:description", content: "Peça feita à mão ponto por ponto." },
    ],
  }),
  component: ProdutoPage,
});

function ProdutoPage() {
  const { slug } = Route.useParams();
  const { addItem, settings } = useCart();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const [activeImg, setActiveImg] = useState(0);
  const [variants, setVariants] = useState<SelectedVariants>({});
  const [qty, setQty] = useState(1);
  const [cep, setCep] = useState("");
  const [quotes, setQuotes] = useState<ReturnType<typeof calculateShippingOptions>>([]);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      return (data ?? null) as unknown as ProductItem | null;
    },
  });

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
      return (data ?? []) as unknown as ProductItem[];
    },
  });

  if (isLoading) return <div className="py-20 text-center text-muted-foreground">Carregando peça...</div>;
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
  const isCustomClosed = product.availability === "encomenda" && !settings.agenda_open;
  const isOutOfStock = product.availability === "pronta" && product.stock <= 0;
  const isWished = wishlistIds.includes(product.id);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addItem(product, qty, variants, { x: rect.left + rect.width / 2, y: rect.top });
    toast.success(`${product.name} adicionado ao carrinho! 🧶`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 md:px-6 md:pb-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl border bg-card">
            <img
              src={product.images[activeImg] ?? product.images[0] ?? "/placeholders/pikachu-amigurumi-1.svg"}
              alt={product.name}
              className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-110"
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`h-16 w-16 overflow-hidden rounded-xl border-2 ${
                    activeImg === i ? "border-terracotta" : "border-transparent"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                product.availability === "pronta" ? "bg-sage text-primary-foreground" : "bg-blush text-chocolate"
              }`}
            >
              {product.availability === "pronta"
                ? `Pronta entrega (${product.stock} em estoque) • Envio em até 2 dias úteis`
                : `Sob encomenda • Produção: ${product.production_days} + envio`}
            </span>
            <button
              type="button"
              onClick={() => (user ? toggleWishlist(product.id) : toast.info("Entre na conta para favoritar 💗"))}
              className="rounded-full border p-2 text-terracotta"
              aria-label="Favoritar"
            >
              <Heart className={`h-4 w-4 ${isWished ? "fill-terracotta" : ""}`} />
            </button>
          </div>

          <h1 className="mt-3 font-script text-4xl font-bold text-foreground md:text-5xl">{product.name}</h1>
          <p className="mt-2 text-3xl font-extrabold text-terracotta">{formatBRL(price)}</p>
          <p className="mt-4 text-sm leading-relaxed text-foreground/85">{product.description}</p>
          <div className="mt-4 space-y-1 text-xs text-muted-foreground">
            {product.size_cm && <p>📏 Tamanho aproximado: {product.size_cm}</p>}
            <p>🧶 Materiais: {product.materials}</p>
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
                      onClick={() => setVariants((v) => ({ ...v, size: s.label }))}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold ${
                        variants.size === s.label ? "border-terracotta bg-terracotta text-primary-foreground" : "bg-card"
                      }`}
                    >
                      {s.label} {s.delta !== 0 ? `(${s.delta > 0 ? "+" : ""}${formatBRL(s.delta)})` : ""}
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
                      onClick={() => setVariants((v) => ({ ...v, color: c.label }))}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold ${
                        variants.color === c.label ? "border-terracotta bg-terracotta text-primary-foreground" : "bg-card"
                      }`}
                    >
                      {c.label}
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
                Com argola de chaveiro {product.options.keyring > 0 ? `(+${formatBRL(product.options.keyring)})` : "(Grátis)"}
              </label>
            )}
          </div>

          {/* Qty + Add */}
          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border bg-card">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 font-bold">
                -
              </button>
              <span className="px-3 text-sm font-bold">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} className="px-3 py-2 font-bold">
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
              {isCustomClosed ? "Encomendas fechadas" : isOutOfStock ? "Esgotado" : "Adicionar ao carrinho"}
            </Button>
          </div>

          {/* CEP Shipping Calculator */}
          <div className="mt-6 rounded-2xl border bg-card p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold">
              <Truck className="h-4 w-4 text-terracotta" /> Calcular frete por CEP
            </p>
            <div className="flex gap-2">
              <Input
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="00000-000"
                maxLength={9}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (cep.replace(/\D/g, "").length < 8) {
                    toast.error("Digite um CEP válido com 8 dígitos.");
                    return;
                  }
                  setQuotes(calculateShippingOptions(cep, price * qty, settings.free_shipping_threshold));
                }}
              >
                Calcular
              </Button>
            </div>
            {quotes.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-xs">
                {quotes.map((q) => (
                  <li key={q.id} className="flex justify-between">
                    <span>
                      <strong>{q.label}</strong> ({q.days})
                    </span>
                    <span className="font-bold text-terracotta">{q.price === 0 ? "Grátis" : formatBRL(q.price)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Accordions */}
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="cuidados">
              <AccordionTrigger>Cuidados com seu amigurumi</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Lavar à mão em água fria ou morna com sabão neutro. Não torcer, não usar alvejante e secar sempre à sombra sobre uma superfície plana.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="trocas">
              <AccordionTrigger>Política de trocas</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Peças a pronta entrega podem ser trocadas em até 7 dias após o recebimento. Peças personalizadas não têm troca, exceto em caso de defeito.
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
          {formatBRL(price * qty)} • Adicionar ao carrinho
        </Button>
      </div>
    </div>
  );
}