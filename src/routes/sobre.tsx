import { createFileRoute, Link } from "@tanstack/react-router";
import { ATELIER_PHOTOS } from "@/lib/atelier-photos";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre a artesã — Fiora Fio" },
      {
        name: "description",
        content:
          "Conheça a Ana Beatriz, artesã por trás da Fiora Fio: amigurumis geek e fofurinhas em crochê, feitos à mão ponto por ponto.",
      },
      { property: "og:title", content: "Sobre a artesã — Fiora Fio" },
      {
        property: "og:description",
        content: "Por trás de cada peça, uma artesã: Ana Beatriz (@aana._.bia), da @fiorafio_.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Sobre a artesã</h1>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-foreground">
        <p>
          Oi! Eu sou a <strong>Ana Beatriz</strong> (@aana._.bia) e é das minhas mãos que nascem as
          peças da <strong>Fiora Fio</strong> (@fiorafio_). Cada amigurumi, roupinha e acessório é
          feito ponto por ponto, um de cada vez, com fio, agulha e bastante carinho — nada de
          produção em massa por aqui 🧶💗
        </p>
        <p>
          Fã de anime, games e desenhos, crio desde Pokémons e duplas de games até fofurinhas de
          nicho e peças personalizadas sob encomenda: é só trazer a ideia (valeu personagem, pet ou
          referência!) que monto a peça do jeitinho que você sonhou.
        </p>
        <p>
          Quando não estou tecendo, estou fotografando as peças prontas por aí e participando de
          eventos geek e feiras de artesanato — adoro encontrar vocês pessoalmente nesses rolês ✨
        </p>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {ATELIER_PHOTOS.slice(0, 4).map((src, idx) => (
          <img
            key={src}
            src={src}
            alt={`Peça de crochê feita à mão pela Ana ${idx + 1}`}
            loading="lazy"
            decoding="async"
            width={400}
            height={400}
            className="aspect-square w-full rounded object-cover"
          />
        ))}
      </div>
      <p className="mt-10 text-sm text-muted-foreground">
        Quer acompanhar o ateliê?{" "}
        <a
          className="font-bold text-terracotta hover:underline"
          href="https://instagram.com/fiorafio_"
          target="_blank"
          rel="noreferrer"
        >
          @fiorafio_ no Instagram
        </a>{" "}
        ·{" "}
        <Link to="/encomenda" className="font-bold text-terracotta hover:underline">
          Pedir uma peça personalizada
        </Link>
      </p>
    </div>
  );
}
