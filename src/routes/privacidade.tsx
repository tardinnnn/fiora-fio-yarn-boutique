import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de privacidade (LGPD) — Fiora Fio" },
      {
        name: "description",
        content:
          "Como a Fiora Fio coleta, usa e protege seus dados ao montar a cestinha e pedir pelo WhatsApp — em linguagem simples, conforme a LGPD.",
      },
      { property: "og:title", content: "Política de privacidade (LGPD) — Fiora Fio" },
      {
        property: "og:description",
        content:
          "Seus dados só para entregar seu pedido com carinho: o que coletamos, por quê e seus direitos.",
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
      <h1 className="font-script text-5xl font-bold text-terracotta">Política de privacidade</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Conforme a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018). Última atualização:
        dezembro de 2026.
      </p>
      <div className="mt-8 space-y-6 leading-relaxed text-foreground/90">
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Quem é a controladora</h2>
          <p className="mt-2">
            A Fiora Fio é uma loja artesanal operada por <strong>Ana Beatriz</strong> (@aana._.bia),
            com atendimento pelo site, pelo WhatsApp da loja e pelo Instagram{" "}
            <strong>@fiorafio_</strong>. Para qualquer assunto de privacidade, fale com a gente
            pelos canais da página de contato.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Quais dados coletamos</h2>
          <p className="mt-2">Coletamos somente o necessário para atender seu pedido:</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              <strong>Dados do pedido:</strong> nome, cidade/bairro, forma de entrega e observações,
              informados por você ao finalizar a cestinha;
            </li>
            <li>
              <strong>Itens e valores do pedido</strong> (código FF-xxxx, peças, quantidades e
              subtotal);
            </li>
            <li>
              <strong>Dados de encomendas personalizadas:</strong> seu contato (WhatsApp/Instagram),
              ideia, tamanho, cores, prazo desejado e o link da imagem de referência que você
              enviar;
            </li>
            <li>
              <strong>Cestinha no aparelho:</strong> os itens da sua cestinha ficam salvos no
              armazenamento local do seu navegador, só no seu dispositivo, para você não perder suas
              escolhas.
            </li>
          </ul>
          <p className="mt-2">
            Não pedimos conta de cliente, não vendemos online neste site e não coletamos documentos
            como CPF. O pagamento (Pix) é combinado na conversa do WhatsApp.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Para que usamos</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Montar, confirmar e entregar seu pedido;</li>
            <li>Responder sobre orçamentos, prazos, frete e pagamentos;</li>
            <li>Cumprir obrigações legais e fiscais aplicáveis a vendas.</li>
          </ul>
          <p className="mt-2">
            Não usamos seus dados para propagandas invasivas nem os vendemos a terceiros.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Compartilhamento</h2>
          <p className="mt-2">
            Seus dados ficam no nosso sistema de pedidos (Supabase) e só são compartilhados quando
            indispensável: com o <strong>WhatsApp (Meta)</strong> para a conversa do pedido e, se
            você escolher envio pelos Correios, com a transportadora apenas com o necessário para a
            entrega.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Guarda e segurança</h2>
          <p className="mt-2">
            Mantemos os registros de pedidos pelo tempo necessário para atendimento, garantias e
            obrigações legais. O acesso ao painel da loja é restrito à administradora, e
            configurações internas (como o CEP de origem da loja) não são exibidas publicamente.
          </p>
        </section>
        <section>
          <h2 className="font-script text-3xl font-bold text-terracotta">Seus direitos</h2>
          <p className="mt-2">
            Pela LGPD, você pode pedir confirmação de uso, acesso, correção, anonimização,
            portabilidade ou exclusão dos seus dados, e revogar consentimentos. É só chamar no
            WhatsApp ou Instagram da loja informando o código do pedido (se tiver) — respondemos com
            carinho e sem burocracia.
          </p>
        </section>
      </div>
    </div>
  );
}
