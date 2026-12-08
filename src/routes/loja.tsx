import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { CollectionItem, ProductItem } from "@/lib/fiora";
import {
  CATEGORY_LABELS,
  catalogOverrideFor,
  getDisplayCategory,
  getDisplayProductName,
  getEffectiveBasePrice,
  isDuplicateCatalogRow,
  normalizeText,
} from "@/lib/fiora";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type SortBy = "vendidos" | "menor" | "maior" | "novidades";

export interface LojaSearch {
  colecao?: string | undefined;
  categoria?: string | undefined;
  busca?: string | undefined;
  disponibilidade?: string | undefined;
  preco?: number | undefined;
  ordenacao?: string | undefined;
}

export const Route = createFileRoute("/loja")({
  validateSearch: (search: Record<string, unknown>): LojaSearch => ({
    colecao: typeof search["colecao"] === "string" ? search["colecao"] : undefined,
    categoria: typeof search["categoria"] === "string" ? search["categoria"] : undefined,
    busca: typeof search["busca"] === "string" ? search["busca"] : undefined,
    disponibilidade:
      typeof search["disponibilidade"] === "string" ? search["disponibilidade"] : undefined,
    preco:
      typeof search["preco"] === "number"
        ? search["preco"]
        : typeof search["preco"] === "string" &&
            search["preco"] !== "" &&
            !Number.isNaN(Number(search["preco"]))
          ? Number(search["preco"])
          : undefined,
    ordenacao: typeof search["ordenacao"] === "string" ? search["ordenacao"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Loja — Fiora Fio" },
      {
        name: "description",
        content: "Explore todos os amigurumis, chaveiros, bolsas e peças de crochê da Fiora Fio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Loja — Fiora Fio" },
      {
        property: "og:description",
        content: "Catálogo completo de crochê artesanal e amigurumis geek.",
      },
    ],
  }),
  component: LojaPage,
});

function LojaPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.busca ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const collectionSlug = search.colecao ?? "";
  const category = search.categoria ?? "";
  const availability = search.disponibilidade ?? "";
  const sortBy: SortBy = (["vendidos", "menor", "maior", "novidades"] as const).includes(
    search.ordenacao as SortBy,
  )
    ? (search.ordenacao as SortBy)
    : "vendidos";

  // Mantém o campo de busca em sincronia quando a URL muda (link externo, voltar/avançar).
  useEffect(() => {
    setQuery(search.busca ?? "");
  }, [search.busca]);

  const patchSearch = (
    partial: Partial<{
      colecao: string | undefined;
      categoria: string | undefined;
      busca: string | undefined;
      disponibilidade: string | undefined;
      preco: number | undefined;
      ordenacao: string | undefined;
    }>,
  ) => {
    void navigate({ search: (prev) => ({ ...prev, ...partial }), replace: true });
  };

  const onQueryChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      patchSearch({ busca: value.trim() ? value : undefined });
    }, 300);
  };

  const { data: collections = [] } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const { data } = await supabase.from("collections").select("*").order("sort_order");
      return (data ?? []) as CollectionItem[];
    },
  });

  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["all-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("active", true);
      if (error) throw error;
      return ((data ?? []) as unknown as ProductItem[]).filter((p) => !isDuplicateCatalogRow(p));
    },
  });

  const priceCeiling = useMemo(() => {
    const max = products.reduce((acc, p) => Math.max(acc, getEffectiveBasePrice(p)), 0);
    return Math.max(300, Math.ceil(max / 10) * 10);
  }, [products]);
  const maxPrice = search.preco ?? priceCeiling;

  const filtered = useMemo(() => {
    const col = collections.find((c) => c.slug === collectionSlug);
    if (collectionSlug && collections.length > 0 && !col) return [];
    const q = normalizeText(query.trim());
    return products
      .filter((p) => {
        if (col) {
          const pSlug =
            catalogOverrideFor(p)?.collectionSlug ??
            collections.find((c) => c.id === p.collection_id)?.slug;
          if (pSlug !== col.slug) return false;
        }
        if (category && getDisplayCategory(p) !== category) return false;
        if (availability && p.availability !== availability) return false;
        if (search.preco != null && getEffectiveBasePrice(p) > search.preco) return false;
        if (q && !normalizeText(`${getDisplayProductName(p)} ${p.description ?? ""}`).includes(q))
          return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "menor") return getEffectiveBasePrice(a) - getEffectiveBasePrice(b);
        if (sortBy === "maior") return getEffectiveBasePrice(b) - getEffectiveBasePrice(a);
        if (sortBy === "novidades") return (b.created_at ?? "").localeCompare(a.created_at ?? "");
        const bySold = (b.sold_count ?? 0) - (a.sold_count ?? 0);
        return bySold !== 0
          ? bySold
          : getDisplayProductName(a).localeCompare(getDisplayProductName(b), "pt-BR");
      });
  }, [products, collections, collectionSlug, category, availability, search.preco, query, sortBy]);

  const hasActiveFilters = Boolean(
    collectionSlug ||
    category ||
    availability ||
    search.preco != null ||
    query.trim() ||
    search.busca,
  );

  const clearFilters = () => {
    setQuery("");
    void navigate({ search: () => ({}), replace: true });
  };

  const selectClass = "rounded-md border bg-background px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Nossa Loja</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Cada peça é feita à mão com fio 100% algodão 🧶
      </p>

      <div className="mt-6 grid gap-3 rounded-3xl border bg-card p-4 md:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <label htmlFor="loja-busca" className="sr-only">
            Buscar peça
          </label>
          <Input
            id="loja-busca"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar amigurumi, bolsa..."
            className="pl-9"
          />
        </div>
        <div>
          <label htmlFor="loja-colecao" className="sr-only">
            Coleção
          </label>
          <select
            id="loja-colecao"
            value={collectionSlug}
            onChange={(e) => patchSearch({ colecao: e.target.value || undefined })}
            className={`${selectClass} w-full`}
          >
            <option value="">Todas coleções</option>
            {collections.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="loja-categoria" className="sr-only">
            Categoria
          </label>
          <select
            id="loja-categoria"
            value={category}
            onChange={(e) => patchSearch({ categoria: e.target.value || undefined })}
            className={`${selectClass} w-full`}
          >
            <option value="">Todas categorias</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="loja-disponibilidade" className="sr-only">
            Disponibilidade
          </label>
          <select
            id="loja-disponibilidade"
            value={availability}
            onChange={(e) => patchSearch({ disponibilidade: e.target.value || undefined })}
            className={`${selectClass} w-full`}
          >
            <option value="">Disponibilidade</option>
            <option value="pronta">Pronta entrega</option>
            <option value="encomenda">Sob encomenda</option>
          </select>
        </div>
        <div>
          <label htmlFor="loja-ordenacao" className="sr-only">
            Ordenação
          </label>
          <select
            id="loja-ordenacao"
            value={sortBy}
            onChange={(e) => patchSearch({ ordenacao: e.target.value })}
            className={`${selectClass} w-full`}
          >
            <option value="vendidos">Mais vendidos</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
            <option value="novidades">Novidades</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:col-span-6">
          <label htmlFor="loja-preco" className="text-xs font-semibold text-muted-foreground">
            Preço máximo: R$ {maxPrice}
          </label>
          <input
            id="loja-preco"
            type="range"
            min={10}
            max={priceCeiling}
            step={10}
            value={maxPrice}
            onChange={(e) => patchSearch({ preco: Number(e.target.value) })}
            className="w-48 accent-terracotta"
          />
          {hasActiveFilters && (
            <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
              Limpar filtros
            </Button>
          )}
          {!isLoading && !isError && (
            <span className="text-xs text-muted-foreground" role="status">
              {filtered.length} {filtered.length === 1 ? "peça" : "peças"}
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <p className="py-16 text-center text-muted-foreground">Carregando fofuras...</p>
      ) : isError ? (
        <div className="py-16 text-center">
          <p className="font-bold text-foreground">Não consegui carregar a loja agora.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Tente de novo em instantes — sua cestinha continua salva 🧶
          </p>
          <Button className="mt-4 rounded-full" onClick={() => void refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">Nenhuma peça encontrada com esses filtros.</p>
          {hasActiveFilters && (
            <Button variant="outline" className="mt-4 rounded-full" onClick={clearFilters}>
              Limpar filtros
            </Button>
          )}
        </div>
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
