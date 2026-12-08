import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/trocas")({
  head: () => ({
    meta: [
      { title: "Trocas e devoluções — Fiora Fio" },
      {
        name: "description",
        content:
          "Política de trocas da Fiora Fio: peças de pronta entrega em até 7 dias; personalizadas têm troca em caso de defeito.",
      },
      { property: "og:title", content: "Trocas e devoluções — Fiora Fio" },
      {
        property: "og:description",
        content: "Como trocar ou devolver sua peça artesanal, passo a passo pelo WhatsApp.",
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
      <h1 className="font-script text-5xl font-bold text-terracotta">Trocas e devoluções</h1>
      <div className="mt-6 space-y-6 text-lg leading-relaxed text-foreground">
        <p>
          Por ser uma loja artesanal pequena, tratamos cada troca no atendimento pessoal pelo
          WhatsApp — é rápido e sem burocracia 💗
        </p>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">
            Peças de pronta entrega
          </h2>
          <p className="mt-2">
            Você pode trocar ou devolver em até <strong>7 dias após o recebimento</strong>, com a
            peça no estado original (sem sinais de uso, cheirinho e embalagem quando houver). É só
            chamar a Ana no WhatsApp com o código do pedido (ex.: FF-0000) e uma foto da peça que
            combinamos o próximo passo.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">
            Peças sob encomenda e personalizadas
          </h2>
          <p className="mt-2">
            Como são feitas sob medida a partir da sua ideia, peças personalizadas{" "}
            <strong>não têm troca por gosto ou tamanho</strong>. Mas, se chegar com qualquer{" "}
            <strong>defeito de confecção</strong> (costura solta, parte faltando, dano no envio), a
            gente resolve: envie fotos pelo WhatsApp em até 7 dias do recebimento para conserto,
            refação ou reembolso, conforme o caso.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">
            Quem paga o frete da devolução?
          </h2>
          <p className="mt-2">
            Em caso de defeito ou erro nosso, o frete de retorno é combinado com a Ana no
            atendimento — você não fica no prejuízo. Em trocas por preferência (cor/tamanho), o
            frete de envio da peça nova é calculado e combinado no WhatsApp antes de qualquer envio.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">
            Depois que a peça volta
          </h2>
          <p className="mt-2">
            Assim que a peça chega de volta ao ateliê, conferimos e te avisamos pelo WhatsApp.
            Havendo valor a reembolsar, o estorno é feito via Pix para a mesma chave usada no
            pagamento, no mesmo combinado.
          </p>
        </section>
      </div>
    </div>
  );
}
