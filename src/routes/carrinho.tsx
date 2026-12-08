import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, MessageCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useCart } from "@/lib/cart-context";
import { formatBRL, formatVariantSummary } from "@/lib/fiora";
import { createWhatsappOrderFn } from "@/lib/whatsapp-order.functions";
import {
  buildWhatsappMessage,
  formatOrderCode,
  hasWhatsappConfigured,
  whatsappUrl,
  DELIVERY_OPTIONS,
} from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/carrinho")({
  head: () => ({
    meta: [
      { title: "Cestinha — Fiora Fio" },
      { name: "description", content: "Revise sua cestinha e finalize o pedido pelo WhatsApp." },
      { property: "og:title", content: "Cestinha — Fiora Fio" },
      {
        property: "og:description",
        content: "Revise sua cestinha e finalize o pedido pelo WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CarrinhoPage,
});

function CarrinhoPage() {
  const { items, updateQty, removeItem, subtotal, clearCart } = useCart();
  const createOrder = useServerFn(createWhatsappOrderFn);
  const [open, setOpen] = useState(false);
  const [sentCode, setSentCode] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [delivery, setDelivery] = useState<(typeof DELIVERY_OPTIONS)[number]>("Retirada");
  const [notes, setNotes] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || city.trim().length < 2) {
      toast.error("Preencha seu nome e cidade/bairro.");
      return;
    }
    const win = window.open("", "_blank");
    setBusy(true);
    try {
      const res = await createOrder({
        data: {
          name,
          city,
          delivery,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            variants: i.variants,
          })),
        },
      });
      if (!hasWhatsappConfigured(res.whatsapp)) {
        win?.close();
        toast.error(
          "A loja ainda não configurou o WhatsApp. Fale com a Ana pelo Instagram @fiorafio_ 💗",
        );
        return;
      }
      const text = buildWhatsappMessage({
        code: formatOrderCode(res.number),
        lines: res.lines,
        subtotal: res.subtotal,
        name,
        city,
        delivery,
        notes,
      });
      const url = whatsappUrl(res.whatsapp, text);
      if (win) win.location.href = url;
      else window.location.href = url;
      clearCart();
      setOpen(false);
      setSentCode(res.number);
    } catch (err) {
      win?.close();
      toast.error(
        err instanceof Error && err.message
          ? err.message
          : "Não conseguimos registrar seu pedido. Tente de novo.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (sentCode != null) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <motion.div
          initial={{ scale: 0.4, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", damping: 10 }}
          className="text-7xl"
        >
          💌
        </motion.div>
        <h1 className="mt-6 font-script text-5xl font-bold text-terracotta">Pedido enviado!</h1>
        <p className="mt-2 text-sm font-bold text-muted-foreground">
          Pedido {formatOrderCode(sentCode)} 💌
        </p>
        <p className="mt-4 text-lg text-foreground">
          A Ana vai te responder pelo WhatsApp para combinar o frete e o pagamento (Pix).
        </p>
        <Button asChild className="mt-8 rounded-full">
          <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }}>
            Voltar à loja
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Sua Cestinha</h1>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg font-bold">Sua cestinha está vazia 🧶</p>
          <Button asChild className="mt-4 rounded-full">
            <Link
              to="/loja"
              search={{ colecao: undefined, categoria: undefined, busca: undefined }}
            >
              Explorar a loja
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div key={item.key} className="flex gap-4 rounded-3xl border bg-card p-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 rounded-2xl object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatVariantSummary(item.variants)}
                      </p>
                      {item.availability === "encomenda" && (
                        <p className="mt-1 text-xs font-semibold text-terracotta">
                          Sob encomenda
                          {item.productionDays
                            ? ` · Produção: ${item.productionDays} + envio`
                            : " · prazo de produção combinado no WhatsApp"}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Remover item"
                      onClick={() => removeItem(item.key)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border">
                      <button
                        type="button"
                        aria-label="Diminuir"
                        onClick={() => updateQty(item.key, item.quantity - 1)}
                        className="px-3 py-1"
                      >
                        -
                      </button>
                      <span className="px-2 text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Aumentar"
                        onClick={() => updateQty(item.key, item.quantity + 1)}
                        className="px-3 py-1"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-bold text-terracotta">
                      {formatBRL(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit space-y-5 rounded-3xl border bg-card p-6">
            <h2 className="font-script text-3xl font-bold text-foreground">Resumo</h2>
            <div className="flex justify-between border-t pt-4 text-lg font-extrabold text-terracotta">
              <span>Subtotal</span>
              <span>{formatBRL(subtotal)}</span>
            </div>
            <p className="rounded-2xl bg-secondary/50 p-3 text-sm">
              O frete e o pagamento (Pix) são combinados no WhatsApp 💬
            </p>
            <Button size="lg" className="w-full rounded-full" onClick={() => setOpen(true)}>
              <MessageCircle className="mr-2 h-4 w-4" /> Finalizar pelo WhatsApp
            </Button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-chocolate/40"
            />
            <motion.form
              onSubmit={submit}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              aria-label="Finalizar pedido"
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg space-y-4 rounded-t-3xl bg-card p-6 shadow-2xl md:bottom-8 md:rounded-3xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-script text-3xl font-bold text-terracotta">Quase lá!</h2>
                <button type="button" aria-label="Fechar" onClick={() => setOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <label className="block text-sm font-bold">
                Nome*
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={100}
                  className="mt-1"
                />
              </label>
              <label className="block text-sm font-bold">
                Cidade/Bairro*
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  maxLength={120}
                  className="mt-1"
                />
              </label>
              <fieldset className="text-sm">
                <legend className="font-bold">Forma de entrega</legend>
                <div className="mt-2 grid gap-2">
                  {DELIVERY_OPTIONS.map((d) => (
                    <label key={d} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="delivery"
                        checked={delivery === d}
                        onChange={() => setDelivery(d)}
                        className="accent-terracotta"
                      />{" "}
                      {d}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block text-sm font-bold">
                Observações (opcional)
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                  className="mt-1"
                />
              </label>
              <Button type="submit" size="lg" disabled={busy} className="w-full rounded-full">
                {busy ? "Enviando..." : "Enviar pelo WhatsApp"}
              </Button>
            </motion.form>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
