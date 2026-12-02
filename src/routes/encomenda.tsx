import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/encomenda")({
  head: () => ({ meta: [{ title: "Encomenda personalizada — Fiora Fio" }, { name: "description", content: "Encomenda personalizada na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Encomenda personalizada — Fiora Fio" }, { property: "og:description", content: "Encomenda personalizada na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Encomenda personalizada</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">Tem uma ideia de peça? Conte pra gente pelo WhatsApp o personagem, o tamanho e as cores que você imagina, e a Ana prepara um orçamento com carinho.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
