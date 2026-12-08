import { Link, useRouterState } from "@tanstack/react-router";
import { Instagram, MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { hasWhatsappConfigured, whatsappUrl as buildWhatsappUrl } from "@/lib/whatsapp";

export function StoreFooter() {
  const { settings } = useCart();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onProductPage = pathname.startsWith("/produto/");
  const whatsappConfigured = hasWhatsappConfigured(settings.whatsapp);
  const whatsappUrl = buildWhatsappUrl(
    settings.whatsapp,
    "Oi Ana! Vim pelo site da Fiora Fio 🧶💗",
  );

  return (
    <>
      <footer className="mt-16 border-t bg-card/80">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-3xl text-terracotta">FIORA FIO</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Amigurumis, roupas e acessórios em crochê feitos à mão com muito carinho por Ana
              Beatriz (@aana._.bia). 💗✨
            </p>
            <div className="mt-4 flex gap-3">
              <a
                href="https://instagram.com/fiorafio_"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
              >
                <Instagram className="h-3.5 w-3.5 text-terracotta" /> @fiorafio_
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Loja</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  to="/loja"
                  search={{ colecao: undefined, categoria: undefined, busca: undefined }}
                  className="hover:text-terracotta"
                >
                  Todos os produtos
                </Link>
              </li>
              <li>
                <Link to="/encomenda" className="hover:text-terracotta">
                  Encomenda personalizada
                </Link>
              </li>
              <li>
                <Link to="/carrinho" className="hover:text-terracotta">
                  Carrinho
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Institucional
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/sobre" className="hover:text-terracotta">
                  Sobre a artesã
                </Link>
              </li>
              <li>
                <Link to="/cuidados" className="hover:text-terracotta">
                  Cuidados com seu amigurumi
                </Link>
              </li>
              <li>
                <Link to="/trocas" className="hover:text-terracotta">
                  Trocas e devoluções
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-terracotta">
                  Perguntas frequentes (FAQ)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Políticas & Contato
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/privacidade" className="hover:text-terracotta">
                  Política de privacidade (LGPD)
                </Link>
              </li>
              <li>
                <Link to="/termos" className="hover:text-terracotta">
                  Termos de uso
                </Link>
              </li>
              <li>
                <Link to="/contato" className="hover:text-terracotta">
                  Fale com a gente
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Fiora Fio • Feito à mão ponto por ponto por Ana Beatriz 🧶💗
        </div>
      </footer>

      {/* Floating WhatsApp / Instagram button */}
      <div
        className={`floating-contact fixed right-5 z-30 flex flex-col gap-2 ${onProductPage ? "bottom-24 md:bottom-5" : "bottom-5"}`}
      >
        <a
          href="https://instagram.com/fiorafio_"
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram Fiora Fio"
          className="flex h-11 w-11 items-center justify-center rounded-full border bg-card text-terracotta shadow-lg transition-transform hover:scale-105"
        >
          <Instagram className="h-5 w-5" />
        </a>
        {whatsappConfigured && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp Fiora Fio"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-primary-foreground shadow-lg transition-transform hover:scale-105"
          >
            <MessageCircle className="h-6 w-6" />
          </a>
        )}
      </div>
    </>
  );
}
