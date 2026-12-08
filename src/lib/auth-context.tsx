import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const hydrateUserMeta = useCallback(async (u: User | null) => {
    if (!u) {
      setIsAdmin(false);
      setWishlistIds([]);
      return;
    }
    const [{ data: roles }, { data: wishes }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", u.id),
      supabase.from("wishlists").select("product_id").eq("user_id", u.id),
    ]);
    setIsAdmin(Boolean(roles?.some((r) => r.role === "admin")));
    setWishlistIds((wishes ?? []).map((w) => w.product_id));
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      hydrateUserMeta(data.user ?? null).finally(() => setLoading(false));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      hydrateUserMeta(u);
    });

    return () => subscription.unsubscribe();
  }, [hydrateUserMeta]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) return;
      const exists = wishlistIds.includes(productId);
      if (exists) {
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
        await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);
      } else {
        setWishlistIds((prev) => [...prev, productId]);
        await supabase.from("wishlists").insert({ user_id: user.id, product_id: productId });
      }
    },
    [user, wishlistIds],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setWishlistIds([]);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, wishlistIds, toggleWishlist, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
