import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { CartItem, ProductItem, PublicStoreSettings, SelectedVariants } from "./fiora";
import { FALLBACK_WHATSAPP, computeVariantPrice, getDisplayProductName } from "./fiora";
import { getPublicSettingsFn } from "./admin.functions";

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
  settings: PublicStoreSettings;
  addItem: (
    product: ProductItem,
    quantity?: number,
    variants?: SelectedVariants,
    origin?: { x: number; y: number },
  ) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
  hasCustomItems: boolean;
  pulseCount: number;
  flyingYarns: FlyingYarn[];
}

const DEFAULT_SETTINGS: PublicStoreSettings = {
  free_shipping_threshold: 250,
  // Falha fechada até a leitura do servidor responder: encomenda não libera no escuro.
  agenda_open: false,
  promo_banner: "",
  whatsapp: FALLBACK_WHATSAPP,
  ready: false,
};

function sanitizeStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((i): i is CartItem => {
      if (!i || typeof i !== "object") return false;
      const c = i as Partial<CartItem>;
      return (
        typeof c.productId === "string" &&
        typeof c.name === "string" &&
        typeof c.unitPrice === "number" &&
        Number.isFinite(c.unitPrice) &&
        typeof c.quantity === "number" &&
        c.quantity > 0
      );
    })
    .map((i) => ({
      ...i,
      variants: i.variants && typeof i.variants === "object" ? i.variants : {},
    }));
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<PublicStoreSettings>(DEFAULT_SETTINGS);
  const [pulseCount, setPulseCount] = useState(0);
  const [flyingYarns, setFlyingYarns] = useState<FlyingYarn[]>([]);

  useEffect(() => {
    try {
      setItems(sanitizeStoredCart(localStorage.getItem(STORAGE_KEY)));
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
    let cancelled = false;
    getPublicSettingsFn()
      .then((data) => {
        if (!cancelled) setSettings({ ...data, ready: true });
      })
      .catch(() => {
        if (!cancelled) setSettings((s) => ({ ...s, ready: true }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Se a agenda fechar, remove sob encomenda da cestinha (só depois que a leitura respondeu).
  useEffect(() => {
    if (settings.ready && !settings.agenda_open) {
      setItems((prev) => prev.filter((i) => i.availability !== "encomenda"));
    }
  }, [settings.ready, settings.agenda_open]);

  const addItem = useCallback(
    (
      product: ProductItem,
      quantity = 1,
      variants: SelectedVariants = {},
      origin?: { x: number; y: number },
    ) => {
      if (product.availability === "encomenda" && (!settings.ready || !settings.agenda_open))
        return;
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
            name: getDisplayProductName(product),
            image: product.images[0] ?? "",
            unitPrice,
            quantity,
            availability: product.availability,
            stock: product.stock,
            variants,
            productionDays:
              product.availability === "encomenda" ? product.production_days : undefined,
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
    [settings.agenda_open, settings.ready],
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
