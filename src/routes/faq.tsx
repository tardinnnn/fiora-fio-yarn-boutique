import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Perguntas frequentes — Fiora Fio" },
      {
        name: "description",
        content:
          "Dúvidas sobre pedidos, frete, Pix, prazos de produção, encomendas personalizadas e trocas na Fiora Fio.",
      },
      { property: "og:title", content: "Perguntas frequentes — Fiora Fio" },
      {
        property: "og:description",
        content: "Como funciona a cestinha, o frete combinado no WhatsApp e os prazos de produção.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const FAQS: { q: string; a: string }[] = [
  {
    q: "Como faço um pedido?",
    a: "Monte sua cestinha com as peças favoritas e toque em “Finalizar pelo WhatsApp”. Você preenche nome, cidade/bairro e a forma de entrega, e a mensagem do pedido (com código FF-xxxx) abre prontinha no WhatsApp da Ana. Sem cadastro, sem pagamento online.",
  },
  {
    q: "E o frete e o pagamento?",
    a: "São combinados com a Ana no WhatsApp 💬 O pagamento é via Pix, e o frete segue a forma de entrega que você escolher: retirada, entrega em mãos ou envio pelos Correios (calculado conforme seu CEP, na conversa).",
  },
  {
    q: "Qual é o prazo de produção?",
    a: "Peças de pronta entrega são enviadas em até 2 dias úteis. Peças sob encomenda são produzidas em 5 a 7 dias úteis (o prazo de cada peça aparece na página do produto) + tempo de envio. Pedido misto segue o prazo da peça mais demorada.",
  },
  {
    q: "Posso pedir uma peça personalizada?",
    a: "Pode! Na página de encomenda você conta a ideia, o tamanho, as cores e pode colar o link de uma imagem de referência. A Ana responde no seu contato com o orçamento, e o prazo começa a contar da confirmação. Peças sob encomenda têm pelo menos 5 a 7 dias de produção.",
  },
  {
    q: "As fotos são das peças reais?",
    a: "Sim! Todas as fotos do site são das peças reais feitas no ateliê. Por serem artesanais, detalhes mínimos (pontinhos, tom exato da cor na tela) podem variar um pouquinho de peça para peça — e é isso que torna cada uma única 🧶",
  },
  {
    q: "Posso trocar ou devolver?",
    a: "Peças de pronta entrega podem ser trocadas em até 7 dias após o recebimento, no estado original. Peças personalizadas não têm troca por gosto, mas qualquer defeito de confecção é resolvido com a Ana no WhatsApp. Veja a página de trocas para o passo a passo.",
  },
  {
    q: "Como cuido do meu amigurumi?",
    a: "Lavagem à mão em água fria ou morna com sabão neutro, sem torcer, e secagem à sombra sobre superfície plana. Todos os detalhes estão na página de cuidados.",
  },
];

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Perguntas frequentes</h1>
      <Accordion type="single" collapsible className="mt-8">
        {FAQS.map((item, idx) => (
          <AccordionItem key={item.q} value={`faq-${idx}`}>
            <AccordionTrigger className="text-left text-base font-bold">{item.q}</AccordionTrigger>
            <AccordionContent className="text-base leading-relaxed text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-10 text-sm text-muted-foreground">
        Não achou sua pergunta?{" "}
        <Link to="/contato" className="font-bold text-terracotta hover:underline">
          Fale com a Ana →
        </Link>
      </p>
    </div>
  );
}
