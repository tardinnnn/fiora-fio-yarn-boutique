import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Copy } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { formatBRL, calculateShippingOptions } from "@/lib/fiora";
import { createOrderFn } from "@/lib/checkout.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Fiora Fio" },
      { name: "description", content: "Finalize seu pedido na Fiora Fio com Pix, cartão ou boleto." },
      { property: "og:title", content: "Checkout — Fiora Fio" },
      { property: "og:description", content: "Finalização de compra segura na Fiora Fio." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, subtotal, clearCart, settings } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [shippingMethod, setShippingMethod] = useState("pac");
  const [shippingCost, setShippingCost] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "cartao" | "boleto">("pix");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ orderNumber: number; pixCode: string; total: number } | null>(null);

  const quotes = cep.replace(/\D/g, "").length === 8
    ? calculateShippingOptions(cep, subtotal, settings.free_shipping_threshold)
    : calculateShippingOptions("01001000", subtotal, settings.free_shipping_threshold);

  const fetchViaCep = async (raw: string) => {
    setCep(raw);
    const clean = raw.replace(/\D/g, "");
    if (clean.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
      const data = (await res.json()) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      };
      if (!data.erro) {
        setStreet(data.logradouro ?? "");
        setNeighborhood(data.bairro ?? "");
        setCity(data.localidade ?? "");
        setState(data.uf ?? "");
        const q = calculateShippingOptions(clean, subtotal, settings.free_shipping_threshold);
        setShippingMethod(q[0]?.id ?? "pac");
        setShippingCost(q[0]?.price ?? 0);
      }
    } catch {
      // ignore network error
    }
  };

  const handleFinish = async () => {
    if (items.length === 0) { toast.error("Seu carrinho está vazio."); return; }
    setSubmitting(true);
    try {
      const res = await createOrderFn({
        data: {
          userId: user?.id ?? null,
          name,
          email,
          phone,
          address: { cep, street, number, complement, neighborhood, city, state },
          shippingMethod,
          shippingCost,
          paymentMethod,
          notes,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, variants: i.variants })),
        },
      });
      setResult({ orderNumber: res.orderNumber, pixCode: res.pixCode, total: res.total });
      clearCart();
      setStep(4);
      toast.success(`Pedido #${res.orderNumber} criado com sucesso! 💗`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao finalizar pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 4 && result) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260 }}
          className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blush/30 text-4xl"
        >
          💗
        </motion.div>
        <h1 className="font-script text-5xl font-bold text-terracotta">Pedido Confirmado!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pedido <strong>#{result.orderNumber}</strong> • Total: <strong>{formatBRL(result.total)}</strong>
        </p>

        {paymentMethod === "pix" && (
          <div className="mt-6 rounded-3xl border bg-card p-6 text-left">
            <p className="text-sm font-bold text-foreground">Pague com Pix (Copia e Cola)</p>
            <p className="mt-2 break-all rounded-xl bg-muted p-3 font-mono text-xs">{result.pixCode}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                navigator.clipboard.writeText(result.pixCode);
                toast.success("Código Pix copiado!");
              }}
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" /> Copiar código Pix
            </Button>
          </div>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <Button asChild className="rounded-full">
            <Link to="/conta">Acompanhar pedido</Link>
          </Button>
          <Button variant="outline" asChild className="rounded-full">
            <Link to="/">Voltar para a home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Finalizar Compra</h1>
      <div className="mt-4 flex gap-2 text-xs font-bold">
        {["1. Identificação", "2. Entrega", "3. Pagamento"].map((label, idx) => (
          <span
            key={label}
            className={`rounded-full px-3 py-1 ${step === idx + 1 ? "bg-terracotta text-primary-foreground" : "bg-muted text-muted-foreground"}`}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="mt-6 rounded-3xl border bg-card p-6">
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Você pode comprar sem cadastro (guest checkout) 🧶</p>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo *" />
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail *" />
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp com DDD *" />
            <Button
              className="rounded-full"
              onClick={() => {
                if (!name.trim() || !email.includes("@") || phone.replace(/\D/g, "").length < 8) {
                  toast.error("Preencha nome, e-mail e WhatsApp válidos."); return;
                }
                setStep(2);
              }}
            >
              Continuar para Entrega
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Input value={cep} onChange={(e) => fetchViaCep(e.target.value)} placeholder="CEP (preenchimento automático ViaCEP)" maxLength={9} />
            <div className="grid gap-3 md:grid-cols-3">
              <Input className="md:col-span-2" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Rua" />
              <Input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Número" />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <Input value={complement} onChange={(e) => setComplement(e.target.value)} placeholder="Complemento" />
              <Input value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} placeholder="Bairro" />
              <Input value={`${city}${state ? ` - ${state}` : ""}`} readOnly placeholder="Cidade - UF" />
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-xs font-bold uppercase">Opção de envio</p>
              {quotes.map((q) => (
                <label key={q.id} className="flex cursor-pointer items-center justify-between rounded-xl border p-3 text-sm">
                  <span>
                    <input
                      type="radio"
                      name="checkout-ship"
                      checked={shippingMethod === q.id}
                      onChange={() => {
                        setShippingMethod(q.id);
                        setShippingCost(q.price);
                      }}
                      className="mr-2 accent-terracotta"
                    />
                    {q.label} <span className="text-xs text-muted-foreground">({q.days})</span>
                  </span>
                  <strong>{q.price === 0 ? "Grátis" : formatBRL(q.price)}</strong>
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => setStep(1)}>
                Voltar
              </Button>
              <Button className="rounded-full" onClick={() => setStep(3)}>
                Continuar para Pagamento
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase">Forma de pagamento (Mercado Pago)</p>
            <div className="grid gap-3 md:grid-cols-3">
              {[
                { id: "pix" as const, label: "Pix (QR Code + Copia e Cola)" },
                { id: "cartao" as const, label: "Cartão de Crédito (parcelado)" },
                { id: "boleto" as const, label: "Boleto Bancário" },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`rounded-2xl border p-4 text-left text-sm font-bold ${
                    paymentMethod === pm.id ? "border-terracotta bg-blush/20" : "bg-background"
                  }`}
                >
                  <CheckCircle2 className={`mb-2 h-4 w-4 ${paymentMethod === pm.id ? "text-terracotta" : "text-muted-foreground"}`} />
                  {pm.label}
                </button>
              ))}
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações do pedido (ex.: é presente, quero laço vermelho...)"
            />
            <div className="flex items-center justify-between border-t pt-4 text-lg font-extrabold text-terracotta">
              <span>Total a pagar</span>
              <span>{formatBRL(subtotal + shippingCost)}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => setStep(2)}>
                Voltar
              </Button>
              <Button className="flex-1 rounded-full" disabled={submitting} onClick={handleFinish}>
                {submitting ? "Confirmando..." : "Confirmar pedido 🧶"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}