import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/trocas")({
  head: () => ({ meta: [{ title: "Trocas e devoluções — Fiora Fio" }, { name: "description", content: "Trocas e devoluções na Fiora Fio, crochê feito à mão." }, { property: "og:title", content: "Trocas e devoluções — Fiora Fio" }, { property: "og:description", content: "Trocas e devoluções na Fiora Fio, crochê feito à mão." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Trocas e devoluções</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">Você pode pedir a devolução em até 7 dias após o recebimento. Peças personalizadas não têm troca, exceto em caso de defeito.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
