import { Link } from "@tanstack/react-router";
import { ShoppingBag, User, ShieldCheck, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";

export function StoreHeader() {
  const { itemCount, setIsOpen, settings, pulseCount } = useCart();
  const { isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-cream/90 backdrop-blur-md">
      {settings.promo_banner && (
        <div className="bg-terracotta px-4 py-1.5 text-center text-xs font-semibold text-primary-foreground">
          {settings.promo_banner}
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-1.5 text-foreground md:hidden"
            aria-label="Abrir menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl">🧶</span>
            <span className="font-script text-3xl font-bold tracking-wide text-terracotta">Fiora Fio</span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-foreground md:flex">
          <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="hover:text-terracotta">
            Loja
          </Link>
          <Link to="/encomenda" className="hover:text-terracotta">
            Encomenda Personalizada
          </Link>
          <Link to="/sobre" className="hover:text-terracotta">
            Sobre a Artesã
          </Link>
          <Link to="/cuidados" className="hover:text-terracotta">
            Cuidados
          </Link>
          <Link to="/faq" className="hover:text-terracotta">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-full bg-sage/25 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-sage/40"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
              Admin
            </Link>
          )}
          <Link
            to="/conta"
            aria-label="Minha conta"
            className="rounded-full p-2 text-foreground transition-colors hover:bg-secondary"
          >
            <User className="h-5 w-5" />
          </Link>
          <motion.button
            key={pulseCount}
            type="button"
            onClick={() => setIsOpen(true)}
            initial={pulseCount > 0 ? { scale: 1.28 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 450, damping: 18 }}
            aria-label="Abrir carrinho"
            className="relative inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-2 text-sm font-bold text-primary-foreground shadow-sm hover:bg-terracotta/90"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{itemCount}</span>
          </motion.button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t bg-card px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold">
            <Link
              to="/loja"
              search={{ colecao: undefined, categoria: undefined, busca: undefined }}
              onClick={() => setMobileOpen(false)}
            >
              Loja
            </Link>
            <Link to="/encomenda" onClick={() => setMobileOpen(false)}>
              Encomenda Personalizada
            </Link>
            <Link to="/sobre" onClick={() => setMobileOpen(false)}>
              Sobre a Artesã
            </Link>
            <Link to="/cuidados" onClick={() => setMobileOpen(false)}>
              Cuidados com seu Amigurumi
            </Link>
            <Link to="/faq" onClick={() => setMobileOpen(false)}>
              FAQ & Contato
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}