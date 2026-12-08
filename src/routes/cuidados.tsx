import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/cuidados")({
  head: () => ({
    meta: [
      { title: "Cuidados com seu amigurumi — Fiora Fio" },
      {
        name: "description",
        content:
          "Como lavar e cuidar do seu amigurumi de crochê para ele durar muitos anos: lavagem à mão, secagem à sombra e armazenamento.",
      },
      { property: "og:title", content: "Cuidados com seu amigurumi — Fiora Fio" },
      {
        property: "og:description",
        content: "Lavar à mão, sabão neutro, nada de torcer: o manual rapidinho do seu amigurumi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const TIPS: { title: string; body: string }[] = [
  {
    title: "Lave à mão, com delicadeza",
    body: "Água fria ou morna e sabão neutro são suficientes. Mergulhe a peça, friccione bem devagar com as mãos e enxágue sem torcer — torcer pode deformar o enchimento e os pontinhos.",
  },
  {
    title: "Nada de alvejante nem máquina",
    body: "Evite alvejante, água sanitária e lavagem na máquina. Para sujeirinhas localizadas, um pano úmido com sabão neutro resolve na hora.",
  },
  {
    title: "Seque à sombra, deitado",
    body: "Depois de lavar, retire o excesso de água apertando de leve com uma toalha limpa e deixe secar à sombra, sobre uma superfície plana. Sol direto pode desbotar as cores.",
  },
  {
    title: "Guarde sequinho",
    body: "Guarde a peça em local seco e arejado, longe de umidade. Se ela pegar poeira, uma escovinha macia e seca dá conta do recado.",
  },
  {
    title: "Cuidado com os olhinhos",
    body: "Os olhinhos são costurados com segurança, mas evite puxões fortes. Para crianças pequenas, supervisione o brincar — são peças artesanais, feitas para durar com carinho.",
  },
];

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Cuidados com seu amigurumi</h1>
      <p className="mt-4 text-lg leading-relaxed text-foreground">
        Seu amigurumi foi feito ponto por ponto à mão — com esses cuidados rapidinhos, ele continua
        fofinho e cheiroso por muitos anos 🧶💗
      </p>
      <div className="mt-10 space-y-4">
        {TIPS.map((tip, idx) => (
          <section key={tip.title} className="rounded-3xl border bg-card p-6">
            <h2 className="font-script text-3xl font-bold text-terracotta">
              {idx + 1}. {tip.title}
            </h2>
            <p className="mt-2 leading-relaxed text-foreground/85">{tip.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
