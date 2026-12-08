import { createFileRoute, Link } from "@tanstack/react-router";
import { Instagram, MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { hasWhatsappConfigured } from "@/lib/whatsapp";
import { WhatsappQuestionnaireButton } from "@/components/WhatsappQuestionnaireButton";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — Fiora Fio" },
      {
        name: "description",
        content:
          "Fale com a Ana Beatriz pelo WhatsApp ou pelo Instagram @fiorafio_ sobre pedidos, encomendas e dúvidas.",
      },
      { property: "og:title", content: "Contato — Fiora Fio" },
      {
        property: "og:description",
        content: "Atendimento carinhoso pelo WhatsApp e Instagram @fiorafio_ 🧶💗",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { settings } = useCart();
  const whatsappConfigured = hasWhatsappConfigured(settings.whatsapp);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Fale com a gente</h1>
      <p className="mt-4 text-lg leading-relaxed text-foreground">
        Dúvida sobre um pedido, encomenda personalizada ou só quer mostrar o amigurumi que chegou? A
        Ana responde pessoalmente, com carinho 💗
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {whatsappConfigured ? (
          <WhatsappQuestionnaireButton
            variant="card"
            className="rounded-3xl border bg-card p-6 text-left transition-colors hover:border-primary/40"
          >
            <MessageCircle className="h-8 w-8 text-terracotta" />
            <h2 className="mt-3 font-script text-3xl font-bold text-foreground">WhatsApp</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Para pedidos, orçamentos e combinações de frete e Pix. Toque e responda rapidinho
              antes de ir para a conversa.
            </p>
          </WhatsappQuestionnaireButton>
        ) : (
          <div className="rounded-3xl border bg-card p-6">
            <MessageCircle className="h-8 w-8 text-terracotta" />
            <h2 className="mt-3 font-script text-3xl font-bold text-foreground">WhatsApp</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Nosso atendimento por WhatsApp está sendo configurado — fale com a gente pelo
              Instagram ao lado 💗
            </p>
          </div>
        )}
        <a
          href="https://instagram.com/fiorafio_"
          target="_blank"
          rel="noreferrer"
          className="rounded-3xl border bg-card p-6 transition-colors hover:border-primary/40"
        >
          <Instagram className="h-8 w-8 text-terracotta" />
          <h2 className="mt-3 font-script text-3xl font-bold text-foreground">@fiorafio_</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Bastidores do ateliê, peças novas e eventos — chama na DM também!
          </p>
        </a>
      </div>

      <div className="mt-8 space-y-2 text-sm text-muted-foreground">
        <p>
          <strong className="text-foreground">Encomenda personalizada?</strong>{" "}
          <Link to="/encomenda" className="font-bold text-terracotta hover:underline">
            Conte sua ideia pelo formulário →
          </Link>
        </p>
        <p>
          <strong className="text-foreground">Dúvidas rápidas?</strong>{" "}
          <Link to="/faq" className="font-bold text-terracotta hover:underline">
            Veja o FAQ →
          </Link>
        </p>
        <p>
          <strong className="text-foreground">Artesã:</strong> Ana Beatriz (@aana._.bia) · Loja:
          @fiorafio_
        </p>
      </div>
    </div>
  );
}
