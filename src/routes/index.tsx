import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Sparkles, ArrowRight, ShoppingBag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { CollectionItem, ProductItem } from "@/lib/fiora";
import { formatBRL } from "@/lib/fiora";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-context";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fiora Fio — Amigurumis e Crochê Geek Feitos à Mão" },
      {
        name: "description",
        content: "Loja artesanal de crochê por Ana Beatriz: amigurumis de Pokémon, animes, games, bolsas e presentes feitos à mão com carinho.",
      },
      { property: "og:title", content: "Fiora Fio — Amigurumis e Crochê Geek" },
      {
        property: "og:description",
        content: "Amigurumis, roupas e acessórios feitos à mão, ponto por ponto.",
      },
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
  { num: "02", title: "Pague com segurança", desc: "Pix, cartão parcelado ou boleto via Mercado Pago." },
  { num: "03", title: "Produção artesanal", desc: "Cada pontinho é feito à mão pela Ana Beatriz." },
  { num: "04", title: "Receba em casa", desc: "Embalado com cheirinho de carinho direto pra você." },
];

const FEEDBACKS = [
  { author: "Mariana S.", handle: "@mari.plays", text: "Meu Pikachu chegou tão perfeito que quase chorei!! O ponto é impecável 💛⚡" },
  { author: "Lucas T.", handle: "@lucast_geek", text: "Comprei o kit de porta-copos de sapinho pro meu setup e todo mundo pergunta onde achei 🐸✨" },
  { author: "Beatriz M.", handle: "@bia_otaku", text: "A bolsa lua e estrela é a coisa mais linda que já usei num evento anime 🌙💗" },
  { author: "Camila R.", handle: "@cami.arts", text: "Atendimento super fofo, chegou embalado com bilhetinho à mão. Já quero o Totoro!" },
];

const EVENTS = [
  { title: "Feira Geek de Outono", caption: "Estande cheio de Pokémons e sorrisos ⚡", rotate: "-3deg" },
  { title: "Festival Anime Local", caption: "Primeira aparição da Bolsa Lua & Estrela 🌙", rotate: "2.5deg" },
  { title: "Encontro de Artesãs", caption: "Novelos, café e muito crochê ao vivo 🧶", rotate: "-2deg" },
];

function Index() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const yarnPathLength = useTransform(scrollYProgress, [0, 1], [0.05, 1]);
  const { addItem } = useCart();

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
        .order("sold_count", { ascending: false })
        .limit(12);
      return (data ?? []) as unknown as ProductItem[];
    },
  });

  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);
  const cosmicBag = products.find((p) => p.slug === "bolsa-lua-estrela");

  return (
    <div className="relative overflow-x-clip">
      {/* Continuous pink yarn thread stitching down the page */}
      {!reduced && (
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed left-4 top-20 z-10 hidden h-[80vh] w-10 opacity-45 lg:block"
          viewBox="0 0 40 600"
          fill="none"
        >
          <motion.path
            d="M20 0 C 35 90, 5 180, 20 270 C 35 360, 5 450, 20 595"
            stroke="var(--blush)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
            style={{ pathLength: yarnPathLength }}
          />
        </svg>
      )}

      {/* 1. HERO */}
      <section className="relative mx-auto flex min-h-[82vh] max-w-6xl flex-col items-center justify-center px-4 py-16 text-center">
        <motion.div
          initial={reduced ? false : { x: -120, rotate: -360, opacity: 0 }}
          animate={{ x: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="mb-4 text-5xl"
        >
          🧶
        </motion.div>

        <svg viewBox="0 0 540 120" className="mx-auto w-full max-w-xl" aria-label="Fiora Fio">
          <motion.path
            d="M24 92 C 130 108, 220 74, 310 92 C 390 108, 460 80, 516 90"
            fill="none"
            stroke="var(--blush)"
            strokeWidth="4"
            strokeLinecap="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
          />
          <text
            x="270"
            y="78"
            textAnchor="middle"
            className="font-script fill-terracotta text-[76px] font-bold"
          >
            Fiora Fio
          </text>
        </svg>

        <p className="mt-4 max-w-xl text-lg font-medium text-foreground/85 md:text-xl">
          Amigurumis, roupas e acessórios feitos à mão, ponto por ponto 💗✨
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button size="lg" className="rounded-full px-8 text-base" asChild>
            <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }}>
              Ver a loja <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="rounded-full border-terracotta/40 px-8 text-base" asChild>
            <Link to="/encomenda">Encomenda personalizada</Link>
          </Button>
        </div>
      </section>

      {/* 2. MANIFESTO */}
      <section className="stitch-border mx-4 my-8 rounded-3xl bg-card/85 px-6 py-16 md:mx-auto md:max-w-5xl md:py-24">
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

      {/* 3. COLEÇÕES */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-script text-4xl font-bold text-terracotta md:text-5xl">Nossas Coleções</h2>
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
              whileHover={reduced ? undefined : { rotateY: 6, rotateX: -4, y: -6 }}
              className="min-w-[230px] snap-start md:min-w-[250px]"
            >
              <Link
                to="/loja"
                search={{ colecao: col.slug, categoria: undefined, busca: undefined }}
                className="flex h-full flex-col justify-between rounded-3xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-lg"
              >
                <span className="text-4xl">{col.emoji}</span>
                <div className="mt-6">
                  <h3 className="text-xl font-bold text-foreground">{col.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{col.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. MAIS VENDIDOS / PRONTA ENTREGA */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-script text-4xl font-bold text-terracotta md:text-5xl">Mais Vendidos & Pronta Entrega</h2>
            <p className="mt-1 text-sm text-muted-foreground">Peças queridinhas prontas para ir pra sua casa</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* 5. CENA BRILHO CÓSMICO */}
      <section className="relative my-12 overflow-hidden bg-midnight py-20 text-cream">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(#E8C56E 1.2px, transparent 1.2px)", backgroundSize: "36px 36px" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:px-6">
          <motion.div
            initial={reduced ? false : { y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="mx-auto max-w-sm"
          >
            <img
              src="/placeholders/bolsa-lua-estrela-1.svg"
              alt="Bolsa Lua e Estrela"
              className="rounded-3xl border border-blush/30 shadow-2xl"
            />
          </motion.div>
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush/20 px-3 py-1 text-xs font-bold text-blush">
              <Sparkles className="h-3.5 w-3.5" /> Edição Brilho Cósmico
            </span>
            <h2 className="mt-4 font-script text-5xl font-bold text-cream md:text-6xl">Bolsa Lua & Estrela</h2>
            <p className="mt-4 text-base text-cream/80">
              Feita em fio azul-noite profundo com estrelinhas penduradas à mão. A companheira perfeita para noites mágicas e eventos geek.
            </p>
            <p className="mt-4 text-2xl font-extrabold text-blush">
              {cosmicBag ? formatBRL(cosmicBag.price) : "R$ 169,90"}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {cosmicBag && (
                <Button
                  size="lg"
                  className="rounded-full bg-blush text-chocolate hover:bg-blush/90"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    addItem(cosmicBag, 1, {}, { x: rect.left, y: rect.top });
                    toast.success("Bolsa Lua & Estrela adicionada ao carrinho! 🌙");
                  }}
                >
                  <ShoppingBag className="mr-2 h-4 w-4" /> Comprar agora
                </Button>
              )}
              <Button size="lg" variant="outline" className="rounded-full border-cream/30 bg-transparent text-cream hover:bg-cream/10" asChild>
                <Link to="/produto/$slug" params={{ slug: "bolsa-lua-estrela" }}>
                  Ver detalhes
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMO FUNCIONA */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <h2 className="text-center font-script text-4xl font-bold text-terracotta md:text-5xl">Como Funciona</h2>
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

      {/* 7. FEEDBACKS <3 */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <h2 className="text-center font-script text-4xl font-bold text-terracotta md:text-5xl">Feedbacks &lt;3</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEEDBACKS.map((fb, idx) => (
            <motion.div
              key={fb.handle}
              initial={reduced ? false : { opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="rounded-2xl border bg-card p-5 shadow-sm"
              style={{ transform: idx % 2 === 0 ? "rotate(-1.5deg)" : "rotate(1.5deg)" }}
            >
              <div className="mb-3 text-center text-xs font-bold text-blush">📌 Varal do Amor</div>
              <p className="text-sm text-foreground">“{fb.text}”</p>
              <p className="mt-4 text-xs font-bold text-terracotta">
                {fb.author} <span className="font-normal text-muted-foreground">{fb.handle}</span>
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 8. EVENTOS (POLAROIDS) */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <h2 className="text-center font-script text-4xl font-bold text-terracotta md:text-5xl">Fiora Fio nos Eventos Geek</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {EVENTS.map((ev) => (
            <div
              key={ev.title}
              className="rounded-xl border bg-card p-4 pb-8 shadow-md transition-transform hover:scale-105"
              style={{ transform: `rotate(${ev.rotate})` }}
            >
              <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-secondary/60 text-5xl">
                🎪🧶
              </div>
              <h3 className="mt-4 font-script text-2xl font-bold text-foreground">{ev.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{ev.caption}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. CTA ENCOMENDA */}
      <section className="mx-4 my-12 rounded-3xl bg-secondary/70 px-6 py-14 text-center md:mx-auto md:max-w-5xl">
        <h2 className="font-script text-4xl font-bold text-terracotta md:text-5xl">
          Não achou o que queria?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-base text-foreground/85">
          Peça uma peça personalizada do seu personagem favorito, pet ou ideia especial! 🧶💗
        </p>
        <Button size="lg" className="mt-6 rounded-full px-8" asChild>
          <Link to="/encomenda">Pedir peça personalizada</Link>
        </Button>
      </section>
    </div>
  );
}
