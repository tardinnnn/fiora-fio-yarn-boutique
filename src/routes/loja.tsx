import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { CollectionItem, ProductItem } from "@/lib/fiora";
import { CATEGORY_LABELS, getEffectiveBasePrice } from "@/lib/fiora";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/loja")({
  validateSearch: (search: Record<string, unknown>) => ({
    colecao: typeof search["colecao"] === "string" ? search["colecao"] : undefined,
    categoria: typeof search["categoria"] === "string" ? search["categoria"] : undefined,
    busca: typeof search["busca"] === "string" ? search["busca"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Loja — Fiora Fio" },
      { name: "description", content: "Explore todos os amigurumis, chaveiros, bolsas e peças de crochê da Fiora Fio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Loja — Fiora Fio" },
      { property: "og:description", content: "Catálogo completo de crochê artesanal e amigurumis geek." },
    ],
  }),
  component: LojaPage,
});

function LojaPage() {
  const searchParams = Route.useSearch();
  const [query, setQuery] = useState(searchParams.busca ?? "");
  const [collectionSlug, setCollectionSlug] = useState(searchParams.colecao ?? "");
  const [category, setCategory] = useState(searchParams.categoria ?? "");
  const [availability, setAvailability] = useState("");
  const [maxPrice, setMaxPrice] = useState(300);
  const [sortBy, setSortBy] = useState<"vendidos" | "menor" | "maior" | "novidades">("vendidos");

  const { data: collections = [] } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const { data } = await supabase.from("collections").select("*").order("sort_order");
      return (data ?? []) as CollectionItem[];
    },
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["all-products"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").eq("active", true);
      return (data ?? []) as unknown as ProductItem[];
    },
  });

  const filtered = useMemo(() => {
    const colId = collections.find((c) => c.slug === collectionSlug)?.id;
    return products
      .filter((p) => {
        if (colId && p.collection_id !== colId) return false;
        if (category && p.category !== category) return false;
        if (availability && p.availability !== availability) return false;
        if (getEffectiveBasePrice(p) > maxPrice) return false;
        if (query.trim() && !p.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "menor") return getEffectiveBasePrice(a) - getEffectiveBasePrice(b);
        if (sortBy === "maior") return getEffectiveBasePrice(b) - getEffectiveBasePrice(a);
        if (sortBy === "vendidos") return (b.sold_count ?? 0) - (a.sold_count ?? 0);
        return 0;
      });
  }, [products, collections, collectionSlug, category, availability, maxPrice, query, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Nossa Loja</h1>
      <p className="mt-1 text-sm text-muted-foreground">Cada peça é feita à mão com fio 100% algodão 🧶</p>

      <div className="mt-6 grid gap-3 rounded-3xl border bg-card p-4 md:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar amigurumi, bolsa..."
            className="pl-9"
          />
        </div>
        <select
          value={collectionSlug}
          onChange={(e) => setCollectionSlug(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="">Todas coleções</option>
          {collections.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.emoji} {c.name}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="">Todas categorias</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="">Disponibilidade</option>
          <option value="pronta">Pronta entrega</option>
          <option value="encomenda">Sob encomenda</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="vendidos">Mais vendidos</option>
          <option value="menor">Menor preço</option>
          <option value="maior">Maior preço</option>
          <option value="novidades">Novidades</option>
        </select>
        <div className="flex items-center gap-3 md:col-span-6">
          <label className="text-xs font-semibold text-muted-foreground">Preço máximo: R$ {maxPrice}</label>
          <input
            type="range"
            min={30}
            max={300}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-48 accent-terracotta"
          />
        </div>
      </div>

      {isLoading ? (
        <p className="py-16 text-center text-muted-foreground">Carregando fofuras...</p>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">Nenhum produto encontrado com esses filtros.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}