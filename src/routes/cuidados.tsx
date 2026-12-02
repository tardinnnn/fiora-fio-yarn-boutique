import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/cuidados")({
  head: () => ({ meta: [{ title: "Cuidados com a peça — Fiora Fio" }, { name: "description", content: "Cuidados com a peça na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Cuidados com a peça — Fiora Fio" }, { property: "og:description", content: "Cuidados com a peça na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Cuidados com a peça</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">Lave à mão com água fria e sabão neutro, não torça e seque à sombra, na horizontal. Assim seu crochê dura muito mais.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
