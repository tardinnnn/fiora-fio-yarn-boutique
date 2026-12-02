import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [{ title: "Perguntas frequentes — Fiora Fio" }, { name: "description", content: "Perguntas frequentes na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Perguntas frequentes — Fiora Fio" }, { property: "og:description", content: "Perguntas frequentes na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Perguntas frequentes</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">Peças prontas são enviadas em poucos dias; peças sob encomenda seguem o prazo de produção informado no produto. Frete e pagamento (Pix) são combinados no WhatsApp.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
