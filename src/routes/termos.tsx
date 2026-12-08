import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de uso — Fiora Fio" },
      {
        name: "description",
        content:
          "Termos de uso da loja Fiora Fio: pedidos pela cestinha e WhatsApp, prazos, pagamento via Pix e trocas.",
      },
      { property: "og:title", content: "Termos de uso — Fiora Fio" },
      {
        property: "og:description",
        content: "As regras rapidinhas de compra, encomenda, prazos e trocas da Fiora Fio.",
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
      <h1 className="font-script text-5xl font-bold text-terracotta">Termos de uso</h1>
      <p className="mt-3 text-sm text-muted-foreground">Última atualização: dezembro de 2026.</p>
      <div className="mt-8 space-y-6 leading-relaxed text-foreground/90">
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">A loja</h2>
          <p className="mt-2">
            A Fiora Fio é uma loja artesanal de crochê operada por Ana Beatriz. Todas as peças são
            feitas à mão, uma a uma, e as fotos do site são das peças reais do ateliê. Pequenas
            variações naturais do feito à mão podem ocorrer entre peças.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Pedidos e pagamento</h2>
          <p className="mt-2">
            Os pedidos são montados na cestinha do site e finalizados pelo <strong>WhatsApp</strong>
            : não há checkout com cartão nem pagamento online neste site. O frete e o pagamento via{" "}
            <strong>Pix</strong> são combinados e confirmados na conversa com a Ana. Um pedido só é
            considerado confirmado após essa combinação.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Prazos</h2>
          <p className="mt-2">
            Peças de pronta entrega são enviadas em até 2 dias úteis. Peças sob encomenda ou
            personalizadas seguem o prazo de produção informado na página do produto (em geral, de 5
            a 7 dias úteis) acrescido do tempo de envio. Em pedidos com itens de tipos diferentes, o
            envio é feito completo quando tudo estiver pronto.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">
            Preços e disponibilidade
          </h2>
          <p className="mt-2">
            Preços em reais (R$) podem ser atualizados pela loja. A disponibilidade de pronta
            entrega é limitada ao estoque artesanal exibido; se uma peça esgotar entre a montagem da
            cestinha e a conversa, avisamos você no WhatsApp antes de confirmar.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">
            Encomendas personalizadas
          </h2>
          <p className="mt-2">
            O formulário de encomenda registra sua ideia para orçamento — ele não fecha preço nem
            reserva produção. Valor, prazo e condições são combinados no atendimento. Imagens de
            referência enviadas por link devem ser de sua autoria ou de uso permitido.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Trocas e cancelamento</h2>
          <p className="mt-2">
            Trocas e devoluções seguem nossa <strong>página de trocas</strong>. Você pode cancelar
            um pedido pelo WhatsApp antes da confirmação ou, para peças sob encomenda, antes do
            início da produção, sem custo.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Privacidade</h2>
          <p className="mt-2">
            O tratamento dos seus dados segue nossa <strong>política de privacidade (LGPD)</strong>,
            em linguagem simples e no fluxo real da loja.
          </p>
        </section>
      </div>
    </div>
  );
}
