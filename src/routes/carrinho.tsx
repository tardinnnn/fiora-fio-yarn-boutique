import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Truck, Tag, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart-context";
import { formatBRL, formatVariantSummary, calculateShippingOptions } from "@/lib/fiora";
import { validateCouponFn } from "@/lib/checkout.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/carrinho")({
  head: () => ({
    meta: [
      { title: "Carrinho — Fiora Fio" },
      { name: "description", content: "Revise os itens do seu carrinho da Fiora Fio." },
      { property: "og:title", content: "Carrinho — Fiora Fio" },
      { property: "og:description", content: "Seu carrinho de compras Fiora Fio." },
    ],
  }),
  component: CarrinhoPage,
});

function CarrinhoPage() {
  const { items, updateQty, removeItem, subtotal, hasCustomItems, settings } = useCart();
  const [cep, setCep] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [quotes, setQuotes] = useState<ReturnType<typeof calculateShippingOptions>>([]);
  const [couponInput, setCouponInput] = useState("");
  const [discount, setDiscount] = useState(0);

  const threshold = settings.free_shipping_threshold || 250;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, (subtotal / threshold) * 100);

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    const res = await validateCouponFn({ data: { code: couponInput, subtotal } });
    if (res.valid) {
      setDiscount(res.discount);
      toast.success(res.message);
    } else {
      setDiscount(0);
      toast.error(res.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Seu Carrinho</h1>

      <div className="mt-4 rounded-2xl border bg-secondary/45 p-4">
        <div className="mb-2 flex justify-between text-xs font-bold">
          <span>
            {remaining > 0 ? `Faltam ${formatBRL(remaining)} para frete grátis 🧶` : "Parabéns! Você ganhou frete grátis 🧶🎉"}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {hasCustomItems && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-blush bg-blush/15 p-3 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 text-terracotta" />
          <span>Seu pedido será enviado completo quando todas as peças estiverem prontas.</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg font-bold">Seu carrinho está vazio 🧶</p>
          <Button asChild className="mt-4 rounded-full">
            <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }}>
              Explorar a loja
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div key={item.key} className="flex gap-4 rounded-3xl border bg-card p-4">
                <img src={item.image} alt={item.name} className="h-24 w-24 rounded-2xl object-cover" />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{formatVariantSummary(item.variants)}</p>
                    </div>
                    <button type="button" onClick={() => removeItem(item.key)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border">
                      <button type="button" onClick={() => updateQty(item.key, item.quantity - 1)} className="px-3 py-1">
                        -
                      </button>
                      <span className="px-2 text-sm font-bold">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.key, item.quantity + 1)} className="px-3 py-1">
                        +
                      </button>
                    </div>
                    <span className="font-bold text-terracotta">{formatBRL(item.unitPrice * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-5 rounded-3xl border bg-card p-6">
            <h2 className="font-script text-3xl font-bold text-foreground">Resumo</h2>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                <Truck className="h-3.5 w-3.5 text-terracotta" /> Frete por CEP
              </label>
              <div className="flex gap-2">
                <Input value={cep} onChange={(e) => setCep(e.target.value)} placeholder="00000-000" maxLength={9} />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (cep.replace(/\D/g, "").length < 8) { toast.error("CEP inválido"); return; }
                    const q = calculateShippingOptions(cep, subtotal, threshold);
                    setQuotes(q);
                    setShippingCost(q[0]?.price ?? 0);
                  }}
                >
                  OK
                </Button>
              </div>
              {quotes.length > 0 && (
                <div className="mt-2 space-y-1 text-xs">
                  {quotes.map((q) => (
                    <label key={q.id} className="flex cursor-pointer items-center justify-between">
                      <span>
                        <input
                          type="radio"
                          name="ship"
                          checked={shippingCost === q.price}
                          onChange={() => setShippingCost(q.price)}
                          className="mr-1.5 accent-terracotta"
                        />
                        {q.label}
                      </span>
                      <strong>{q.price === 0 ? "Grátis" : formatBRL(q.price)}</strong>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                <Tag className="h-3.5 w-3.5 text-terracotta" /> Cupom de desconto (ex: BEMVINDA10)
              </label>
              <div className="flex gap-2">
                <Input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Código" />
                <Button type="button" variant="outline" onClick={applyCoupon}>
                  Aplicar
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Desconto</span>
                  <span>-{formatBRL(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Frete</span>
                <span>{shippingCost === 0 ? "A calcular / Grátis" : formatBRL(shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-lg font-extrabold text-terracotta">
                <span>Total</span>
                <span>{formatBRL(Math.max(0, subtotal - discount + shippingCost))}</span>
              </div>
            </div>

            <Button asChild size="lg" className="w-full rounded-full">
              <Link to="/checkout">Ir para o Checkout</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}