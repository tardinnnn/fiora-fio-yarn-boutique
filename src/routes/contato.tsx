import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/contato")({
  head: () => ({ meta: [{ title: "Contato — Fiora Fio" }, { name: "description", content: "Contato na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Contato — Fiora Fio" }, { property: "og:description", content: "Contato na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Contato</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">Fale com a gente pelo Instagram @fiorafio_ ou pelo WhatsApp do botão flutuante. Respondemos com carinho!</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
