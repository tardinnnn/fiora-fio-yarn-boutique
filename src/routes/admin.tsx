import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  CATEGORY_LABELS,
  ORDER_STATUS_LABELS,
  formatBRL,
  normalizeText,
  type CollectionItem,
  type ProductItem,
} from "@/lib/fiora";
import {
  getAdminSettingsFn,
  updateStoreSettingsFn,
  getOrdersFn,
  updateOrderStatusFn,
  getCustomRequestsFn,
  updateCustomRequestFn,
} from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel administrativo — Fiora Fio" },
      { name: "description", content: "Painel administrativo da Fiora Fio." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type AdminTab = "produtos" | "colecoes" | "pedidos" | "orcamentos" | "configuracoes";

const TABS: { id: AdminTab; label: string }[] = [
  { id: "produtos", label: "Produtos" },
  { id: "colecoes", label: "Coleções" },
  { id: "pedidos", label: "Pedidos" },
  { id: "orcamentos", label: "Orçamentos" },
  { id: "configuracoes", label: "Configurações" },
];

function AdminPage() {
  const { user, loading, isAdmin, signOut } = useAuth();
  if (loading) return <p className="px-4 py-16 text-center text-muted-foreground">Carregando…</p>;
  if (!user) return <LoginForm />;
  if (!isAdmin)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p>Esta conta não tem acesso ao painel.</p>
        <Button variant="outline" className="mt-4" onClick={signOut}>
          Sair
        </Button>
      </div>
    );
  return <AdminShell onSignOut={signOut} />;
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error("Não deu certo: confira e-mail e senha.");
  };

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-16">
      <h1 className="font-display text-4xl text-terracotta">Painel administrativo</h1>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="pw">Senha</Label>
        <Input
          id="pw"
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={busy}>
        Entrar
      </Button>
    </form>
  );
}

function AdminShell({ onSignOut }: { onSignOut: () => void }) {
  const [tab, setTab] = useState<AdminTab>("produtos");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl text-terracotta">Painel da Fiora Fio</h1>
        <Button variant="outline" size="sm" onClick={onSignOut}>
          Sair
        </Button>
      </div>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Seções do painel">
        {TABS.map((t) => (
          <Button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            variant={tab === t.id ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "produtos" && <ProductsAdmin />}
        {tab === "colecoes" && <CollectionsAdmin />}
        {tab === "pedidos" && <OrdersAdmin />}
        {tab === "orcamentos" && <CustomRequestsAdmin />}
        {tab === "configuracoes" && <SettingsAdmin />}
      </div>
    </div>
  );
}

function parseBRL(text: string): number {
  return Number(text.replace(/\./g, "").replace(",", "."));
}

function slugify(text: string): string {
  return normalizeText(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatOptionsText(list?: { label: string; delta: number }[]): string {
  return (list ?? []).map((o) => `${o.label}:${o.delta}`).join("; ");
}

function parseOptionsText(text: string): { label: string; delta: number }[] {
  return text
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const idx = part.lastIndexOf(":");
      if (idx < 0) return { label: part, delta: 0 };
      const delta = Number(part.slice(idx + 1).replace(",", "."));
      return { label: part.slice(0, idx).trim(), delta: Number.isFinite(delta) ? delta : 0 };
    })
    .filter((o) => o.label);
}

function SectionTitle({ children, action }: { children: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-3xl text-terracotta">{children}</h2>
      {action}
    </div>
  );
}

/* ---------------------------------- Produtos ---------------------------------- */

function ProductsAdmin() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [filter, setFilter] = useState("");
  const [showInactive, setShowInactive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const [{ data, error: pError }, { data: cols }] = await Promise.all([
      supabase.from("products").select("*").order("name"),
      supabase.from("collections").select("*").order("sort_order"),
    ]);
    setLoading(false);
    if (pError) {
      setError("Não consegui carregar os produtos.");
      return;
    }
    setError("");
    setProducts((data ?? []) as unknown as ProductItem[]);
    setCollections((cols ?? []) as CollectionItem[]);
  };
  useEffect(() => {
    void load();
  }, []);

  const shown = products.filter(
    (p) =>
      (showInactive || p.active) && normalizeText(p.name).includes(normalizeText(filter.trim())),
  );

  const createDraft = async () => {
    const { error: insError } = await supabase.from("products").insert({
      name: "Nova peça",
      slug: `nova-peca-${Date.now()}`,
      price: 59.9,
      description: "",
      images: [],
      category: "amigurumi",
      collection_id: null,
      availability: "encomenda",
      production_days: "5 a 7 dias úteis",
      materials: "Fio de algodão",
      size_cm: "",
      options: {},
      active: false,
    });
    if (insError) {
      toast.error("Não consegui criar a peça nova.");
      return;
    }
    toast.success("Peça criada (inativa) — edite nome, fotos e preço, depois ative e salve 💗");
    void load();
  };

  return (
    <div>
      <SectionTitle
        action={
          <Button size="sm" onClick={createDraft}>
            + Nova peça
          </Button>
        }
      >
        Produtos
      </SectionTitle>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Input
          className="max-w-xs"
          placeholder="Buscar produto…"
          aria-label="Buscar produto"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="accent-terracotta"
          />
          Mostrar inativos
        </label>
      </div>
      {loading ? (
        <p className="py-10 text-center text-muted-foreground">Carregando produtos…</p>
      ) : error ? (
        <p className="py-10 text-center font-bold">{error}</p>
      ) : shown.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">Nenhuma peça por aqui ainda.</p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {shown.map((p) => (
            <ProductEditor key={p.id} product={p} collections={collections} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductEditor({
  product,
  collections,
  onSaved,
}: {
  product: ProductItem;
  collections: CollectionItem[];
  onSaved: () => void;
}) {
  const [name, setName] = useState(product.name);
  const [slug, setSlug] = useState(product.slug);
  const [description, setDescription] = useState(product.description);
  const [price, setPrice] = useState(String(product.price).replace(".", ","));
  const [promoPrice, setPromoPrice] = useState(
    product.promo_price != null ? String(product.promo_price).replace(".", ",") : "",
  );
  const [category, setCategory] = useState(product.category || "amigurumi");
  const [collectionId, setCollectionId] = useState(product.collection_id ?? "");
  const [availability, setAvailability] = useState(product.availability || "encomenda");
  const [stock, setStock] = useState(String(product.stock ?? 0));
  const [productionDays, setProductionDays] = useState(product.production_days ?? "");
  const [sizeCm, setSizeCm] = useState(product.size_cm ?? "");
  const [materials, setMaterials] = useState(product.materials ?? "");
  const [featured, setFeatured] = useState(Boolean(product.featured));
  const [active, setActive] = useState(Boolean(product.active));
  const [sizesText, setSizesText] = useState(formatOptionsText(product.options?.sizes));
  const [colorsText, setColorsText] = useState(formatOptionsText(product.options?.colors));
  const [keyringText, setKeyringText] = useState(
    typeof product.options?.keyring === "number"
      ? String(product.options.keyring).replace(".", ",")
      : "",
  );
  const [images, setImages] = useState<string[]>(product.images ?? []);
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const upload = async (files: FileList | File[]) => {
    const list = [...files];
    if (!list.length) return;
    setBusy(true);
    const uploaded: string[] = [];
    for (const file of list) {
      const path = `${product.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error } = await supabase.storage
        .from("products")
        .upload(path, file, { contentType: file.type });
      if (error) {
        toast.error("Não consegui enviar uma das fotos.");
        continue;
      }
      const { data } = await supabase.storage
        .from("products")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (data?.signedUrl) uploaded.push(data.signedUrl);
    }
    setBusy(false);
    if (uploaded.length) {
      setImages((prev) => [...prev, ...uploaded]);
      toast.info("Fotos carregadas — clique em Salvar. 💗");
    }
  };

  const moveImage = (index: number, dir: -1 | 1) => {
    const next = [...images];
    const target = next[index + dir];
    const current = next[index];
    if (target === undefined || current === undefined) return;
    next[index] = target;
    next[index + dir] = current;
    setImages(next);
  };

  const save = async () => {
    const value = parseBRL(price);
    const promo = promoPrice.trim() ? parseBRL(promoPrice) : null;
    const finalSlug = slug.trim() || slugify(name);
    if (!name.trim() || !finalSlug || !Number.isFinite(value) || value <= 0) {
      toast.error("Preencha nome e um preço válido.");
      return;
    }
    if (promo != null && (!Number.isFinite(promo) || promo < 0)) {
      toast.error("Preço promocional inválido.");
      return;
    }
    const keyring = keyringText.trim() ? parseBRL(keyringText) : undefined;
    const sizes = parseOptionsText(sizesText);
    const colors = parseOptionsText(colorsText);
    const options: ProductItem["options"] = {
      ...(sizes.length ? { sizes } : {}),
      ...(colors.length ? { colors } : {}),
      ...(keyring != null && Number.isFinite(keyring) ? { keyring } : {}),
    };
    setBusy(true);
    const { error } = await supabase
      .from("products")
      .update({
        name: name.trim(),
        slug: finalSlug,
        description,
        price: value,
        promo_price: promo,
        category,
        collection_id: collectionId || null,
        availability,
        stock: Math.max(0, Math.floor(Number(stock) || 0)),
        production_days: productionDays,
        size_cm: sizeCm,
        materials,
        featured,
        active,
        images,
        options: options as never,
      })
      .eq("id", product.id);
    setBusy(false);
    if (error) toast.error("Não foi possível salvar. Confira se o endereço (slug) já não existe.");
    else {
      toast.success(`${name} salvo 💗`);
      onSaved();
    }
  };

  const selectClass = "w-full rounded-md border bg-background px-3 py-2 text-sm";

  return (
    <div className="grid gap-4 rounded border bg-card p-4">
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="flex flex-col gap-1">
            <img
              src={src}
              alt={`${name} foto ${i + 1}`}
              className="h-24 w-24 rounded object-cover"
            />
            <div className="flex items-center gap-1 text-[11px]">
              <button
                type="button"
                aria-label="Mover foto para trás"
                className="border px-1.5 py-0.5"
                onClick={() => moveImage(i, -1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Mover foto para frente"
                className="border px-1.5 py-0.5"
                onClick={() => moveImage(i, 1)}
              >
                →
              </button>
              <button
                type="button"
                aria-label="Remover foto"
                className="border px-1.5 py-0.5 text-destructive"
                onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
              >
                ✕
              </button>
            </div>
            {i === 0 && (
              <span className="text-center text-[10px] font-bold text-terracotta">principal</span>
            )}
          </div>
        ))}
        {images.length === 0 && <p className="text-xs text-muted-foreground">Sem fotos ainda.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="cursor-pointer font-bold text-terracotta hover:underline">
          Adicionar fotos
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && void upload(e.target.files)}
          />
        </label>
        <span className="flex items-center gap-1">
          <Input
            className="h-8 w-56 text-xs"
            placeholder="…ou cole a URL de uma foto"
            aria-label="URL da foto"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              if (imageUrl.trim()) {
                setImages((prev) => [...prev, imageUrl.trim()]);
                setImageUrl("");
              }
            }}
          >
            Adicionar URL
          </Button>
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <Label>Nome</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label>Endereço (slug)</Label>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
        </div>
        <div>
          <Label>Preço (R$)</Label>
          <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <Label>Preço promocional (opcional)</Label>
          <Input
            inputMode="decimal"
            placeholder="vazio = sem promoção"
            value={promoPrice}
            onChange={(e) => setPromoPrice(e.target.value)}
          />
        </div>
        <div>
          <Label>Coleção</Label>
          <select
            className={selectClass}
            value={collectionId}
            onChange={(e) => setCollectionId(e.target.value)}
          >
            <option value="">Sem coleção</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Categoria</Label>
          <select
            className={selectClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Disponibilidade</Label>
          <select
            className={selectClass}
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
          >
            <option value="pronta">Pronta entrega</option>
            <option value="encomenda">Sob encomenda</option>
          </select>
        </div>
        <div>
          <Label>Estoque (pronta entrega)</Label>
          <Input inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} />
        </div>
        <div>
          <Label>Prazo de produção (sob encomenda)</Label>
          <Input
            placeholder="5 a 7 dias úteis"
            value={productionDays}
            onChange={(e) => setProductionDays(e.target.value)}
          />
        </div>
        <div>
          <Label>Tamanho aproximado</Label>
          <Input
            placeholder="Ex.: 12 cm"
            value={sizeCm}
            onChange={(e) => setSizeCm(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <Label>Materiais</Label>
          <Input value={materials} onChange={(e) => setMaterials(e.target.value)} />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <Label>Tamanhos (rótulo:delta separados por ;)</Label>
          <Input
            placeholder="Mini:0; Médio:25"
            value={sizesText}
            onChange={(e) => setSizesText(e.target.value)}
          />
        </div>
        <div>
          <Label>Cores (rótulo:delta separados por ;)</Label>
          <Input
            placeholder="Amarelo:0; Rosa:5"
            value={colorsText}
            onChange={(e) => setColorsText(e.target.value)}
          />
        </div>
        <div>
          <Label>Argola de chaveiro (+R$, vazio = sem opção)</Label>
          <Input
            inputMode="decimal"
            value={keyringText}
            onChange={(e) => setKeyringText(e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label>Descrição</Label>
        <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-terracotta"
            />
            Destaque na home
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-terracotta"
            />
            Ativa no site
          </label>
          <span className="text-xs text-muted-foreground">Atual: {formatBRL(product.price)}</span>
        </div>
        <Button size="sm" disabled={busy} onClick={save}>
          Salvar
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------- Coleções ---------------------------------- */

function CollectionsAdmin() {
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("collections").select("*").order("sort_order");
    setLoading(false);
    setCollections((data ?? []) as CollectionItem[]);
  };
  useEffect(() => {
    void load();
  }, []);

  const createDraft = async () => {
    const { error } = await supabase.from("collections").insert({
      name: "Nova coleção",
      slug: `nova-colecao-${Date.now()}`,
      emoji: "🧶",
      description: "",
      image_url: "",
      sort_order: collections.length,
    });
    if (error) toast.error("Não consegui criar a coleção.");
    else {
      toast.success("Coleção criada — edite e salve 💗");
      void load();
    }
  };

  return (
    <div>
      <SectionTitle
        action={
          <Button size="sm" onClick={createDraft}>
            + Nova coleção
          </Button>
        }
      >
        Coleções
      </SectionTitle>
      {loading ? (
        <p className="py-10 text-center text-muted-foreground">Carregando coleções…</p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {collections.map((c) => (
            <CollectionEditor key={c.id} collection={c} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}

function CollectionEditor({
  collection,
  onSaved,
}: {
  collection: CollectionItem;
  onSaved: () => void;
}) {
  const [name, setName] = useState(collection.name);
  const [slug, setSlug] = useState(collection.slug);
  const [emoji, setEmoji] = useState(collection.emoji);
  const [description, setDescription] = useState(collection.description);
  const [imageUrl, setImageUrl] = useState(collection.image_url ?? "");
  const [sortOrder, setSortOrder] = useState(String(collection.sort_order ?? 0));
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const { error } = await supabase
      .from("collections")
      .update({
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        emoji,
        description,
        image_url: imageUrl,
        sort_order: Number(sortOrder) || 0,
      })
      .eq("id", collection.id);
    setBusy(false);
    if (error) toast.error("Não foi possível salvar a coleção.");
    else {
      toast.success("Coleção salva 💗");
      onSaved();
    }
  };

  const remove = async () => {
    if (!window.confirm(`Excluir a coleção “${collection.name}”? As peças ficam sem coleção.`))
      return;
    const { error } = await supabase.from("collections").delete().eq("id", collection.id);
    if (error) toast.error("Não consegui excluir (existem peças nesta coleção?).");
    else {
      toast.success("Coleção excluída.");
      onSaved();
    }
  };

  return (
    <div className="grid gap-3 rounded border bg-card p-4 md:grid-cols-[90px_minmax(0,1fr)_160px_180px]">
      <div>
        <Label>Emoji</Label>
        <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Nome</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label>Slug</Label>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
        </div>
        <div>
          <Label>Descrição</Label>
          <Input value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <Label>URL da foto (opcional)</Label>
          <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
        </div>
      </div>
      <div>
        <Label>Ordem</Label>
        <Input
          inputMode="numeric"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        />
      </div>
      <div className="flex items-end gap-2">
        <Button size="sm" disabled={busy} onClick={save}>
          Salvar
        </Button>
        <Button size="sm" variant="outline" onClick={remove}>
          Excluir
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------- Pedidos ---------------------------------- */

interface AdminOrderItem {
  name: string;
  quantity: number;
  unit_price: number;
}

interface AdminOrder {
  id: string;
  number: number;
  name: string;
  city: string;
  notes: string;
  shipping_method: string;
  status: string;
  subtotal: number;
  total: number;
  tracking_code: string | null;
  created_at: string;
  items: AdminOrderItem[];
}

function OrdersAdmin() {
  const loadOrders = useServerFn(getOrdersFn);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = (await loadOrders()) as unknown as AdminOrder[];
      setOrders(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não consegui carregar os pedidos.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <SectionTitle>Pedidos do WhatsApp</SectionTitle>
      {loading ? (
        <p className="py-10 text-center text-muted-foreground">Carregando pedidos…</p>
      ) : orders.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">Nenhum pedido ainda.</p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {orders.map((o) => (
            <OrderEditor key={`${o.id}-${o.status}`} order={o} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderEditor({ order, onSaved }: { order: AdminOrder; onSaved: () => void }) {
  const updateStatus = useServerFn(updateOrderStatusFn);
  const [status, setStatus] = useState(order.status);
  const [tracking, setTracking] = useState(order.tracking_code ?? "");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await updateStatus({
        data: {
          id: order.id,
          status: status as never,
          tracking_code: tracking.trim() || null,
        },
      });
      toast.success(`Pedido FF-${String(order.number).padStart(4, "0")} atualizado 💗`);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-bold">
          Pedido FF-{String(order.number).padStart(4, "0")}{" "}
          <span className="text-xs font-medium text-muted-foreground">
            · {new Date(order.created_at).toLocaleString("pt-BR")} ·{" "}
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
        </p>
        <p className="font-bold text-terracotta">{formatBRL(order.total ?? order.subtotal)}</p>
      </div>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        {order.items.map((it, idx) => (
          <li key={idx}>
            {it.quantity}x {it.name} — {formatBRL(it.unit_price * it.quantity)}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm">
        <strong>{order.name}</strong> · {order.city} · {order.shipping_method}
        {order.notes ? <span className="text-muted-foreground"> · Obs.: {order.notes}</span> : null}
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor={`status-${order.id}`}>Status</Label>
          <select
            id={`status-${order.id}`}
            className="rounded-md border bg-background px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor={`tracking-${order.id}`}>Código de rastreio</Label>
          <Input
            id={`tracking-${order.id}`}
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            className="w-48"
          />
        </div>
        <Button size="sm" disabled={busy} onClick={save}>
          Salvar status
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------- Orçamentos ---------------------------------- */

interface AdminCustomRequest {
  id: string;
  name: string;
  contact: string;
  email: string;
  reference: string;
  size: string;
  color: string;
  deadline: string;
  images: string[];
  status: string;
  quote_value: number | null;
  admin_notes: string;
  created_at: string;
}

const CUSTOM_STATUSES = [
  "novo",
  "em conversa",
  "orçamento enviado",
  "aprovado",
  "produzindo",
  "concluído",
  "cancelado",
];

function CustomRequestsAdmin() {
  const loadRequests = useServerFn(getCustomRequestsFn);
  const [requests, setRequests] = useState<AdminCustomRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = (await loadRequests()) as unknown as AdminCustomRequest[];
      setRequests(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não consegui carregar as encomendas.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <SectionTitle>Orçamentos personalizados</SectionTitle>
      {loading ? (
        <p className="py-10 text-center text-muted-foreground">Carregando encomendas…</p>
      ) : requests.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">Nenhuma encomenda recebida ainda.</p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {requests.map((r) => (
            <CustomRequestEditor key={r.id} request={r} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}

function CustomRequestEditor({
  request,
  onSaved,
}: {
  request: AdminCustomRequest;
  onSaved: () => void;
}) {
  const updateRequest = useServerFn(updateCustomRequestFn);
  const [status, setStatus] = useState(request.status || "novo");
  const [quote, setQuote] = useState(
    request.quote_value != null ? String(request.quote_value).replace(".", ",") : "",
  );
  const [notes, setNotes] = useState(request.admin_notes ?? "");
  const [busy, setBusy] = useState(false);

  const statusOptions = CUSTOM_STATUSES.includes(status)
    ? CUSTOM_STATUSES
    : [status, ...CUSTOM_STATUSES];

  const save = async () => {
    setBusy(true);
    try {
      await updateRequest({
        data: {
          id: request.id,
          status,
          quote_value: quote.trim() ? parseBRL(quote) : null,
          admin_notes: notes,
        },
      });
      toast.success("Encomenda atualizada 💗");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-bold">
          {request.name}{" "}
          <span className="text-xs font-medium text-muted-foreground">
            · {new Date(request.created_at).toLocaleString("pt-BR")}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">
          {request.contact}
          {request.email ? ` · ${request.email}` : ""}
        </p>
      </div>
      <p className="mt-2 whitespace-pre-line text-sm">{request.reference}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {[
          request.size && `Tamanho: ${request.size}`,
          request.color && `Cores: ${request.color}`,
          request.deadline && `Prazo: ${request.deadline}`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {request.images?.map((src) => (
        <p key={src} className="mt-1 text-xs">
          <a
            className="text-terracotta hover:underline"
            href={src}
            target="_blank"
            rel="noreferrer"
          >
            Imagem de referência
          </a>
        </p>
      ))}
      <div className="mt-3 grid gap-3 md:grid-cols-[200px_180px_minmax(0,1fr)_auto]">
        <div>
          <Label htmlFor={`cr-status-${request.id}`}>Status</Label>
          <select
            id={`cr-status-${request.id}`}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor={`cr-quote-${request.id}`}>Valor do orçamento (R$)</Label>
          <Input
            id={`cr-quote-${request.id}`}
            inputMode="decimal"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor={`cr-notes-${request.id}`}>Anotações internas</Label>
          <Input
            id={`cr-notes-${request.id}`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="flex items-end">
          <Button size="sm" disabled={busy} onClick={save}>
            Salvar
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Configurações ---------------------------------- */

function SettingsAdmin() {
  const loadSettings = useServerFn(getAdminSettingsFn);
  const updateSettings = useServerFn(updateStoreSettingsFn);
  const [whatsapp, setWhatsapp] = useState("");
  const [agendaOpen, setAgendaOpen] = useState(true);
  const [promoBanner, setPromoBanner] = useState("");
  const [threshold, setThreshold] = useState("250");
  const [originCep, setOriginCep] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadSettings()
      .then((data) => {
        setWhatsapp(data.whatsapp ?? "");
        setAgendaOpen(Boolean(data.agenda_open));
        setPromoBanner(data.promo_banner ?? "");
        setThreshold(String(data.free_shipping_threshold ?? 250));
        setOriginCep(data.origin_cep ?? "");
      })
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Não consegui carregar as configurações."),
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSettings({
        data: {
          whatsapp,
          agenda_open: agendaOpen,
          promo_banner: promoBanner,
          free_shipping_threshold: Number(threshold.replace(",", ".")) || 0,
          origin_cep: originCep,
        },
      });
      toast.success("Configurações salvas 💗 Recarregue a página para ver tudo aplicado.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  };

  if (loading)
    return <p className="py-10 text-center text-muted-foreground">Carregando configurações…</p>;

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5 rounded border bg-card p-6">
      <SectionTitle>Configurações da loja</SectionTitle>
      <div>
        <Label htmlFor="cfg-whatsapp">WhatsApp da loja (com DDI 55)</Label>
        <Input
          id="cfg-whatsapp"
          inputMode="tel"
          placeholder="55 + DDD + número, só dígitos"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Só dígitos: 55 + DDD + número (ex.: 5511987654321). É para este número que os pedidos da
          cestinha são enviados.
        </p>
      </div>
      <label className="flex items-center gap-2 font-bold">
        <input
          type="checkbox"
          checked={agendaOpen}
          onChange={(e) => setAgendaOpen(e.target.checked)}
          className="h-5 w-5 accent-terracotta"
        />
        Agenda de encomendas aberta
      </label>
      <p className="text-xs text-muted-foreground">
        Com a agenda fechada, peças sob encomenda ficam com o botão desativado (“Encomendas fechadas
        no momento”) e o formulário de encomenda mostra o aviso ao visitante.
      </p>
      <div>
        <Label htmlFor="cfg-banner">Aviso no topo do site</Label>
        <Input
          id="cfg-banner"
          maxLength={200}
          placeholder="Ex.: Frete grátis acima de R$ 250 🧶💗"
          value={promoBanner}
          onChange={(e) => setPromoBanner(e.target.value)}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="cfg-threshold">Frete grátis a partir de (R$)</Label>
          <Input
            id="cfg-threshold"
            inputMode="decimal"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="cfg-cep">CEP de origem (privado)</Label>
          <Input
            id="cfg-cep"
            inputMode="numeric"
            maxLength={9}
            value={originCep}
            onChange={(e) => setOriginCep(e.target.value)}
          />
        </div>
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? "Salvando…" : "Salvar configurações"}
      </Button>
    </form>
  );
}
