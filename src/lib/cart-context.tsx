import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { CartItem, ProductItem, SelectedVariants, StoreSettings } from "./fiora";
import { computeVariantPrice } from "./fiora";
import { supabase } from "@/integrations/supabase/client";

const STORAGE_KEY = "fiora_fio_cart_v1";

interface FlyingYarn {
  id: number;
  x: number;
  y: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  settings: StoreSettings;
  addItem: (product: ProductItem, quantity?: number, variants?: SelectedVariants, origin?: { x: number; y: number }) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
  hasCustomItems: boolean;
  pulseCount: number;
  flyingYarns: FlyingYarn[];
}

const DEFAULT_SETTINGS: StoreSettings = {
  free_shipping_threshold: 250,
  origin_cep: "01001000",
  agenda_open: true,
  promo_banner: "Frete grátis acima de R$ 250 🧶💗",
  whatsapp: "5511999999999",
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [pulseCount, setPulseCount] = useState(0);
  const [flyingYarns, setFlyingYarns] = useState<FlyingYarn[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    supabase
      .from("store_settings")
      .select("free_shipping_threshold, origin_cep, agenda_open, promo_banner, whatsapp")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setSettings({
            free_shipping_threshold: Number(data.free_shipping_threshold ?? 250),
            origin_cep: data.origin_cep ?? "01001000",
            agenda_open: Boolean(data.agenda_open),
            promo_banner: data.promo_banner ?? "",
            whatsapp: data.whatsapp ?? "5511999999999",
          });
        }
      });
  }, []);

  // If agenda closes, remove sob encomenda items from cart automatically
  useEffect(() => {
    if (!settings.agenda_open) {
      setItems((prev) => prev.filter((i) => i.availability !== "encomenda"));
    }
  }, [settings.agenda_open]);

  const addItem = useCallback(
    (product: ProductItem, quantity = 1, variants: SelectedVariants = {}, origin?: { x: number; y: number }) => {
      if (product.availability === "encomenda" && !settings.agenda_open) return;
      const unitPrice = computeVariantPrice(product, variants);
      const key = `${product.id}__${variants.size ?? ""}__${variants.color ?? ""}__${variants.keyring ? "1" : "0"}`;

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty =
            product.availability === "pronta"
              ? Math.min(product.stock || 99, existing.quantity + quantity)
              : existing.quantity + quantity;
          return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0] ?? "/placeholders/pikachu-amigurumi-1.svg",
            unitPrice,
            quantity,
            availability: product.availability,
            stock: product.stock,
            variants,
          },
        ];
      });

      setPulseCount((c) => c + 1);
      if (origin && typeof window !== "undefined") {
        const id = Date.now() + Math.random();
        setFlyingYarns((prev) => [...prev, { id, x: origin.x, y: origin.y }]);
        setTimeout(() => {
          setFlyingYarns((prev) => prev.filter((y) => y.id !== id));
        }, 750);
      }
      setIsOpen(true);
    },
    [settings.agenda_open],
  );

  const updateQty = useCallback((key: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) => {
        if (i.key !== key) return i;
        const capped = i.availability === "pronta" && i.stock > 0 ? Math.min(i.stock, qty) : qty;
        return { ...i, quantity: capped };
      });
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const hasCustomItems = items.some((i) => i.availability === "encomenda");

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        settings,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        subtotal,
        itemCount,
        hasCustomItems,
        pulseCount,
        flyingYarns,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}