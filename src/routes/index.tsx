import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import type { CollectionItem, ProductItem } from "@/lib/fiora";
import { isDuplicateCatalogRow } from "@/lib/fiora";
import { ProductCard } from "@/components/ProductCard";
import { ThreadsHero } from "@/components/threads/ThreadsHero";
import { ThreadDivider } from "@/components/ThreadDivider";
import { Button } from "@/components/ui/button";
import { ATELIER_PHOTOS } from "@/lib/atelier-photos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fiora Fio — Amigurumis e Crochê Geek Feitos à Mão" },
      {
        name: "description",
        content:
          "Loja artesanal de crochê por Ana Beatriz: amigurumis de Pokémon, animes, games, bolsas e presentes feitos à mão com carinho.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Fiora Fio — Amigurumis e Crochê Geek" },
      {
        property: "og:description",
        content: "Amigurumis, roupas e acessórios feitos à mão, ponto por ponto.",
      },
      ...(ATELIER_PHOTOS[0] ? [{ property: "og:image", content: ATELIER_PHOTOS[0] }] : []),
      ...(ATELIER_PHOTOS[0] ? [{ name: "twitter:image", content: ATELIER_PHOTOS[0] }] : []),
    ],
  }),
  component: Index,
});

const MANIFESTO_WORDS =
  "Cada ponto guarda um pedacinho de carinho, nostalgia e magia geek — feito à mão especialmente para acompanhar suas aventuras.".split(
    " ",
  );

const STEPS = [
  { num: "01", title: "Escolha", desc: "Explore pronta entrega ou personalize sua peça." },
  { num: "02", title: "Monte sua cestinha", desc: "Junte suas peças favoritas na cestinha." },
  {
    num: "03",
    title: "Finalize no WhatsApp",
    desc: "Seu pedido vai prontinho para a Ana pelo WhatsApp.",
  },
  { num: "04", title: "Pague via Pix e receba", desc: "Combine frete e Pix e receba com carinho." },
];

const FEEDBACKS: { image: string; alt: string }[] = [];

function Index() {
  const reduced = useReducedMotion();

  const { data: collections = [] } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const { data } = await supabase.from("collections").select("*").order("sort_order");
      return (data ?? []) as CollectionItem[];
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ["home-products"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("active", true)
        .eq("featured", true)
        .order("sold_count", { ascending: false })
        .limit(8);
      return ((data ?? []) as unknown as ProductItem[]).filter((p) => !isDuplicateCatalogRow(p));
    },
  });

  const featuredProducts = products;

  return (
    <div className="editorial-home relative overflow-x-clip">
      {/* 1. Fios em movimento */}
      <ThreadsHero />

      {/* 2. MANIFESTO */}
      <section className="manifesto stitch-border mx-4 my-8 rounded-3xl bg-card/85 px-6 py-16 md:mx-auto md:max-w-5xl md:py-24">
        <p className="mx-auto max-w-3xl text-center text-2xl font-semibold leading-relaxed text-foreground md:text-4xl">
          {MANIFESTO_WORDS.map((word, idx) => (
            <motion.span
              key={idx}
              initial={reduced ? false : { opacity: 0.18, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: reduced ? 0 : idx * 0.035, duration: 0.35 }}
              className="mr-2 inline-block"
            >
              {word}
            </motion.span>
          ))}
        </p>
      </section>

      <ThreadDivider />
      {/* 3. COLEÇÕES */}
      <section id="colecoes" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-14 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-4xl text-terracotta md:text-6xl">Nossas Coleções</h2>
            <p className="mt-1 text-sm text-muted-foreground">Escolha seu universo favorito</p>
          </div>
          <Link
            to="/loja"
            search={{ colecao: undefined, categoria: undefined, busca: undefined }}
            className="text-sm font-bold text-terracotta hover:underline"
          >
            Ver tudo →
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
          {collections.map((col) => (
            <motion.div
              key={col.id}
              whileHover={reduced ? {} : { rotateY: 6, rotateX: -4, y: -6 }}
              className="min-w-[230px] snap-start md:min-w-[250px]"
            >
              <Link
                to="/loja"
                search={{ colecao: col.slug, categoria: undefined, busca: undefined }}
                className="collection-tile flex h-full flex-col justify-between border p-6 transition-colors hover:text-primary"
              >
                {col.image_url ? (
                  <img
                    src={col.image_url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="mb-4 h-32 w-full rounded object-cover"
                  />
                ) : (
                  <span className="text-4xl">{col.emoji}</span>
                )}
                <div className="mt-6">
                  <h3 className="text-xl font-bold text-foreground">{col.name}</h3>
                  {col.description && (
                    <p className="mt-1 text-xs text-muted-foreground">{col.description}</p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <ThreadDivider />
      {/* 4. QUERIDINHAS EM DESTAQUE */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="font-display text-4xl text-terracotta md:text-6xl">
                Queridinhas do Ateliê
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                As peças em destaque, feitas à mão pela Ana 💗
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}

      <ThreadDivider />
      {/* GALERIA REAL */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <h2 className="text-center font-display text-4xl text-terracotta md:text-6xl">
          Direto do ateliê
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Peças reais feitas à mão pela Ana, ponto por ponto 🧶
        </p>
        <div className="mt-10 columns-2 gap-4 md:columns-3 lg:columns-4">
          {ATELIER_PHOTOS.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt={`Peça de crochê feita à mão pela Fiora Fio ${idx + 1}`}
              loading="lazy"
              decoding="async"
              className="mb-4 w-full break-inside-avoid rounded border bg-card"
            />
          ))}
        </div>
      </section>

      <ThreadDivider />
      {/* 6. COMO FUNCIONA */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <h2 className="text-center font-display text-4xl text-terracotta md:text-6xl">
          Como Funciona
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.num} className="stitch-border rounded-3xl bg-card p-6 text-center">
              <span className="font-script text-3xl font-bold text-blush">{s.num}</span>
              <h3 className="mt-2 text-lg font-bold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <ThreadDivider />
      {/* 7. FEEDBACKS <3 */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <h2 className="text-center font-display text-4xl text-terracotta md:text-6xl">
          Feedbacks &lt;3
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEEDBACKS.length === 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Em breve, os prints reais de quem já adotou uma peça 💗
            </p>
          ) : (
            FEEDBACKS.map((fb, idx) => (
              <img
                key={fb.image}
                src={fb.image}
                alt={fb.alt}
                loading="lazy"
                className="rounded-2xl border bg-card p-2 shadow-sm"
                style={{ transform: idx % 2 === 0 ? "rotate(-1.5deg)" : "rotate(1.5deg)" }}
              />
            ))
          )}
        </div>
      </section>

      <ThreadDivider />
      {/* 8. EVENTOS (POLAROIDS REAIS CHEGAM COM AS FOTOS) */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <h2 className="text-center font-display text-4xl text-terracotta md:text-6xl">
          Fiora Fio nos Eventos Geek
        </h2>
        <p className="mx-auto mt-8 max-w-xl rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Em breve, as polaroids do estande em feiras e eventos geek 🧶💗
        </p>
      </section>

      {/* 9. CTA ENCOMENDA */}
      <section className="order-cta mx-4 my-12 rounded-3xl bg-secondary/70 px-6 py-14 text-center md:mx-auto md:max-w-5xl">
        <h2 className="font-display text-4xl text-terracotta md:text-6xl">
          Não achou o que queria?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-base text-foreground/85">
          Peça uma peça personalizada do seu personagem favorito, pet ou ideia especial! 🧶💗
        </p>
        <Button size="lg" variant="editorial" className="mt-6 px-8" asChild>
          <Link to="/encomenda">Pedir peça personalizada</Link>
        </Button>
      </section>
    </div>
  );
}
