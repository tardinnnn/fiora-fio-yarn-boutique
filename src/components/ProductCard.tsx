import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { ProductItem } from "@/lib/fiora";
import { formatBRL, getEffectiveBasePrice } from "@/lib/fiora";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";

export function ProductCard({ product }: { product: ProductItem }) {
  const { addItem, settings } = useCart();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const isWished = wishlistIds.includes(product.id);
  const isCustomClosed = product.availability === "encomenda" && !settings.agenda_open;
  const isOutOfStock = product.availability === "pronta" && product.stock <= 0;
  const basePrice = getEffectiveBasePrice(product);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (isCustomClosed || isOutOfStock) return;
    const rect = e.currentTarget.getBoundingClientRect();
    addItem(product, 1, {}, { x: rect.left + rect.width / 2, y: rect.top });
    toast.success(`${product.name} adicionado ao carrinho! 🧶`);
  };

  const handleWish = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info("Entre na sua conta para salvar na lista de desejos 💗");
      return;
    }
    await toggleWishlist(product.id);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded border bg-card transition-colors hover:border-primary/40">
      <Link to="/produto/$slug" params={{ slug: product.slug }} className="relative aspect-square overflow-hidden bg-cream">
        <img
          src={product.images[0] ?? "/placeholders/pikachu-amigurumi-1.svg"}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-0"
        />
        <img
          src={product.images[1] ?? product.images[0] ?? "/placeholders/pikachu-amigurumi-1.svg"}
          alt={`${product.name} detalhe`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${
            product.availability === "pronta"
              ? "bg-sage text-chocolate"
              : "bg-blush text-chocolate"
          }`}
        >
          {product.availability === "pronta" ? "Pronta entrega" : "Sob encomenda"}
        </span>
        <button
          type="button"
          onClick={handleWish}
          aria-label="Salvar nos favoritos"
          className="absolute right-3 top-3 rounded-full bg-card/85 p-2 text-terracotta shadow-xs backdrop-blur-xs transition-transform hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${isWished ? "fill-terracotta" : ""}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link to="/produto/$slug" params={{ slug: product.slug }} className="font-display text-2xl text-foreground hover:text-terracotta">
            {product.name}
          </Link>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-base font-medium text-terracotta">{formatBRL(basePrice)}</span>
            {product.promo_price != null && product.promo_price > 0 && (
              <span className="text-xs text-muted-foreground line-through">{formatBRL(product.price)}</span>
            )}
          </div>
        </div>

        <Button
          size="sm"
          variant="editorialOutline"
          className="mt-3 w-full"
          disabled={isCustomClosed || isOutOfStock}
          onClick={handleAdd}
        >
          <ShoppingBag className="mr-1.5 h-4 w-4" />
          {isCustomClosed
            ? "Encomendas fechadas"
            : isOutOfStock
              ? "Esgotado"
              : "Adicionar ao carrinho"}
        </Button>
      </div>
    </div>
  );
}