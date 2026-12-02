import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: [{ title: "Termos de uso — Fiora Fio" }, { name: "description", content: "Termos de uso na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Termos de uso — Fiora Fio" }, { property: "og:description", content: "Termos de uso na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Termos de uso</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">Ao comprar na Fiora Fio, você concorda com os prazos de produção, as condições de troca e a forma de pagamento combinada no atendimento.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
