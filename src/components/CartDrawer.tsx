import { Link } from "@tanstack/react-router";
import { ShoppingBag, Trash2, Plus, Minus, Truck, AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { formatBRL, formatVariantSummary } from "@/lib/fiora";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQty,
    removeItem,
    subtotal,
    hasCustomItems,
    settings,
    flyingYarns,
  } = useCart();
  const threshold = settings.free_shipping_threshold ?? 250;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = threshold > 0 ? Math.min(100, (subtotal / threshold) * 100) : 100;

  return (
    <>
      {/* Flying yarn ball animation to cart */}
      <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
        <AnimatePresence>
          {flyingYarns.map((y) => (
            <motion.div
              key={y.id}
              initial={{ x: y.x, y: y.y, scale: 1.2, opacity: 1 }}
              animate={{
                x: typeof window !== "undefined" ? window.innerWidth - 56 : 900,
                y: 24,
                scale: 0.4,
                opacity: 0.2,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="fixed left-0 top-0 text-2xl drop-shadow"
            >
              🧶
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-chocolate/35 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "100%", y: 0 }}
              animate={{ x: 0, y: 0 }}
              exit={{ x: "100%", y: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="editorial-drawer fixed bottom-0 right-0 top-auto z-50 flex max-h-[88vh] w-full flex-col rounded-t-3xl border-t bg-card shadow-2xl md:top-0 md:max-h-screen md:max-w-md md:rounded-l-3xl md:rounded-tr-none md:border-l md:border-t-0"
            >
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-terracotta" />
                  <h2 className="font-display text-2xl text-foreground">Seu Carrinho</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Fechar carrinho"
                  className="rounded-full p-2 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Free shipping bar */}
              <div className="border-b bg-secondary/45 px-5 py-3">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-foreground">
                  <span className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-terracotta" />
                    {remaining > 0 ? (
                      <>Faltam {formatBRL(remaining)} para frete grátis 🧶</>
                    ) : (
                      <>Você ganhou frete grátis! 🎉🧶</>
                    )}
                  </span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {hasCustomItems && (
                <div className="mx-5 mt-3 flex items-start gap-2 rounded-xl border border-blush/50 bg-blush/15 p-3 text-xs text-foreground">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <span>
                    Seu pedido será enviado completo quando todas as peças sob encomenda estiverem
                    prontas.
                  </span>
                </div>
              )}

              <div className="flex-1 overflow-y-auto px-5 py-4">
                {items.length === 0 ? (
                  <div className="flex h-56 flex-col items-center justify-center text-center">
                    <span className="mb-3 text-5xl">🧶</span>
                    <p className="font-semibold text-foreground">Seu carrinho está vazio</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Que tal adotar um amigurumi feito à mão?
                    </p>
                    <Button asChild className="mt-4" onClick={() => setIsOpen(false)}>
                      <Link
                        to="/loja"
                        search={{ colecao: undefined, categoria: undefined, busca: undefined }}
                      >
                        Ver a loja
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.key}
                        className="flex gap-3 rounded-2xl border bg-background/70 p-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                          loading="lazy"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                to="/produto/$slug"
                                params={{ slug: item.slug }}
                                onClick={() => setIsOpen(false)}
                                className="text-sm font-bold text-foreground hover:text-terracotta"
                              >
                                {item.name}
                              </Link>
                              {formatVariantSummary(item.variants) && (
                                <p className="text-xs text-muted-foreground">
                                  {formatVariantSummary(item.variants)}
                                </p>
                              )}
                              {item.availability === "encomenda" && (
                                <p className="text-xs font-semibold text-terracotta">
                                  Sob encomenda
                                  {item.productionDays ? ` · Produção: ${item.productionDays}` : ""}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label="Remover item"
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border bg-card">
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, item.quantity - 1)}
                                className="p-1.5 text-foreground hover:text-terracotta"
                                aria-label="Diminuir"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, item.quantity + 1)}
                                className="p-1.5 text-foreground hover:text-terracotta"
                                aria-label="Aumentar"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-bold text-terracotta">
                              {formatBRL(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {items.length > 0 && (
                <div className="border-t bg-background/80 px-5 py-4">
                  <div className="mb-3 flex items-center justify-between text-base font-bold">
                    <span>Subtotal</span>
                    <span className="text-terracotta">{formatBRL(subtotal)}</span>
                  </div>
                  <p className="mb-3 rounded-xl bg-secondary/60 p-2.5 text-xs">
                    O frete e o pagamento (Pix) são combinados no WhatsApp 💬
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" asChild onClick={() => setIsOpen(false)}>
                      <Link to="/carrinho">Ver carrinho</Link>
                    </Button>
                    <Button asChild onClick={() => setIsOpen(false)}>
                      <Link to="/carrinho">Finalizar pelo WhatsApp</Link>
                    </Button>
                  </div>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
