import { Link } from "@tanstack/react-router";
import { ShieldCheck, Menu, X } from "lucide-react";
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
      <div className="editorial-header-inner">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((v) => !v)}
            className="editorial-mobile-toggle text-foreground"
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Link to="/" className="editorial-logo" aria-label="Fiora Fio, início">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="16" cy="16" r="10" /><path d="M8 11c6 2 10 6 14 13M7 17c5 0 11 3 14 9M12 7c3 4 9 7 13 8M10 24c2-6 7-12 14-14" /></svg>
            <span className="editorial-brand text-foreground">FIORA FIO<small>Ateliê de crochê</small></span>
          </Link>
        </div>

        <nav aria-label="Menu principal" className="editorial-nav editorial-desktop-nav">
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

        <div className="editorial-header-tools flex items-center gap-2">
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
            <Button variant="ghost" onClick={() => setIsOpen(true)} aria-label={`Abrir cestinha, ${itemCount} itens`} className="editorial-cart hover:bg-secondary">
              <span>Cestinha</span>
              <span className="editorial-cart-count">{itemCount}</span>
            </Button>
          </motion.div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t bg-background px-6 py-5 min-[821px]:hidden">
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