import { Link } from "@tanstack/react-router";
import { ShoppingBag, ShieldCheck, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";

export function StoreHeader() {
  const { itemCount, setIsOpen, settings, pulseCount } = useCart();
  const { isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-5 md:px-10">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((v) => !v)}
            className="text-foreground lg:hidden"
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Link to="/" className="flex items-center gap-2">
            <span className="editorial-brand text-foreground">FIORA FIO<small>Ateliê de crochê</small></span>
          </Link>
        </div>

        <nav aria-label="Menu principal" className="editorial-nav hidden items-center gap-7 text-foreground lg:flex">
          <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="hover:text-terracotta">
            <span>I.</span> Loja
          </Link>
          <Link to="/" hash="colecoes" className="hover:text-terracotta"><span>II.</span> Coleções</Link>
          <Link to="/encomenda" className="hover:text-terracotta">
            <span>III.</span> Encomenda
          </Link>
          <Link to="/sobre" className="hover:text-terracotta">
            <span>IV.</span> Sobre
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
          <motion.div
            key={pulseCount}
            initial={pulseCount > 0 ? { scale: 1.28 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 450, damping: 18 }}
          >
            <Button variant="ghost" onClick={() => setIsOpen(true)} aria-label={`Abrir cestinha, ${itemCount} itens`} className="gap-2 px-2 text-xs font-normal uppercase hover:bg-secondary">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cestinha</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-primary/40 text-primary">{itemCount}</span>
            </Button>
          </motion.div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t bg-background px-6 py-5 lg:hidden">
          <nav aria-label="Menu móvel" className="editorial-nav flex flex-col gap-5">
            <Link
              to="/loja"
              search={{ colecao: undefined, categoria: undefined, busca: undefined }}
              onClick={() => setMobileOpen(false)}
            >
              <span>I.</span> Loja
            </Link>
            <Link to="/" hash="colecoes" onClick={() => setMobileOpen(false)}><span>II.</span> Coleções</Link>
            <Link to="/encomenda" onClick={() => setMobileOpen(false)}>
              <span>III.</span> Encomenda
            </Link>
            <Link to="/sobre" onClick={() => setMobileOpen(false)}>
              <span>IV.</span> Sobre
            </Link>
            <Link to="/cuidados" onClick={() => setMobileOpen(false)}>
              Cuidados com seu Amigurumi
            </Link>
            <Link to="/faq" onClick={() => setMobileOpen(false)}>
              FAQ & Contato
            </Link>
            {settings.promo_banner && <p className="border-t pt-4 text-primary">{settings.promo_banner}</p>}
          </nav>
        </div>
      )}
    </header>
  );
}