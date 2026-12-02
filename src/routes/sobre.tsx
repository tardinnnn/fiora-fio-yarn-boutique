import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/sobre")({
  head: () => ({ meta: [{ title: "Sobre a Fiora Fio — Fiora Fio" }, { name: "description", content: "Sobre a Fiora Fio na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Sobre a Fiora Fio — Fiora Fio" }, { property: "og:description", content: "Sobre a Fiora Fio na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Sobre a Fiora Fio</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">A Fiora Fio nasceu das mãos da Ana Beatriz (@aana._.bia). Cada peça é feita à mão, ponto por ponto, com carinho, nostalgia e magia geek.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
