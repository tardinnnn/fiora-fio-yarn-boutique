import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { formatBRL } from "@/lib/fiora";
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

interface AdminProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  active: boolean;
}

function AdminPage() {
  const { user, loading, isAdmin, signOut } = useAuth();
  if (loading) return <p className="px-4 py-16 text-center text-muted-foreground">Carregando…</p>;
  if (!user) return <LoginForm />;
  if (!isAdmin)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p>Esta conta não tem acesso ao painel.</p>
        <Button variant="outline" className="mt-4" onClick={signOut}>Sair</Button>
      </div>
    );
  return <ProductsAdmin onSignOut={signOut} />;
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
    setBusy(false);
    if (error) toast.error("Não deu certo: confira e-mail e senha.");
    else if (mode === "up") toast.success("Conta criada! Confirme pelo link enviado ao seu e-mail.");
  };

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-16">
      <h1 className="font-display text-4xl text-terracotta">Painel administrativo</h1>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="pw">Senha</Label>
        <Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <Button type="submit" disabled={busy}>{mode === "in" ? "Entrar" : "Criar conta"}</Button>
      <button type="button" className="text-sm text-terracotta hover:underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
      </button>
    </form>
  );
}

function ProductsAdmin({ onSignOut }: { onSignOut: () => void }) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [filter, setFilter] = useState("");

  const load = async () => {
    const { data } = await supabase
      .from("products")
      .select("id,name,description,price,images,active")
      .eq("active", true)
      .order("created_at");
    setProducts((data ?? []) as AdminProduct[]);
  };
  useEffect(() => {
    void load();
  }, []);

  const shown = products.filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl text-terracotta">Produtos</h1>
        <Button variant="outline" size="sm" onClick={onSignOut}>Sair</Button>
      </div>
      <Input className="mt-6" placeholder="Buscar produto…" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="mt-6 flex flex-col gap-4">
        {shown.map((p) => (
          <ProductEditor key={p.id} product={p} onSaved={load} />
        ))}
      </div>
    </div>
  );
}

function ProductEditor({ product, onSaved }: { product: AdminProduct; onSaved: () => void }) {
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description);
  const [price, setPrice] = useState(String(product.price).replace(".", ","));
  const [image, setImage] = useState(product.images[0] ?? "");
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    const path = `${product.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const { error } = await supabase.storage.from("products").upload(path, file, { contentType: file.type });
    if (error) {
      setBusy(false);
      toast.error("Não consegui enviar a foto.");
      return;
    }
    const { data } = await supabase.storage.from("products").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    setBusy(false);
    if (data?.signedUrl) {
      setImage(data.signedUrl);
      toast.info("Foto carregada — clique em Salvar.");
    }
  };

  const save = async () => {
    const value = Number(price.replace(/\./g, "").replace(",", "."));
    if (!name.trim() || !Number.isFinite(value) || value <= 0) {
      toast.error("Preencha nome e um preço válido.");
      return;
    }
    setBusy(true);
    const images = image ? [image, ...product.images.slice(1).filter((i) => i !== image)] : product.images;
    const { error } = await supabase
      .from("products")
      .update({ name: name.trim(), description, price: value, images })
      .eq("id", product.id);
    setBusy(false);
    if (error) toast.error("Não foi possível salvar.");
    else {
      toast.success(`${name} salvo 💗`);
      onSaved();
    }
  };

  return (
    <div className="grid gap-4 rounded border bg-card p-4 sm:grid-cols-[140px_minmax(0,1fr)]">
      <div className="flex flex-col gap-2">
        <img src={image} alt={name} className="aspect-square w-full rounded object-cover" />
        <label className="cursor-pointer text-center text-xs text-terracotta hover:underline">
          Trocar foto
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
          <div>
            <Label>Nome</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label>Preço (R$)</Label>
            <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
        </div>
        <div>
          <Label>Descrição</Label>
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">Atual: {formatBRL(product.price)}</span>
          <Button size="sm" disabled={busy} onClick={save}>Salvar</Button>
        </div>
      </div>
    </div>
  );
}
