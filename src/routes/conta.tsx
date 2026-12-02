import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/conta")({
  head: () => ({ meta: [{ title: "Minha conta — Fiora Fio" }, { name: "description", content: "Minha conta na Fiora Fio, crochê feito à mão." }] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Minha conta</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground">A área da cliente está sendo reformulada. Seus pedidos são acompanhados pelo WhatsApp.</p>
      <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }} className="mt-8 inline-block font-bold text-terracotta hover:underline">Ver a loja →</Link>
    </div>
  );
}
