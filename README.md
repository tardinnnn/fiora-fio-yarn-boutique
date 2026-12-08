# Fiora Fio

Crie um e-commerce cinematográfico, com scroll animado e carrinho de compras completo, para a FIORA FIO, uma loja artesanal de crochê (amigurumis, roupas e acessórios) feita à mão por Ana Beatriz (@aana._.bia). Instagram: @fiorafio_.
O site precisa encantar como uma experiência visual e, ao mesmo tempo, vender de verdade: catálogo, carrinho, checkout, pagamento, frete e painel administrativo.
## Essência da marca
- Uma marca fofa, afetiva e geek. Cada peça é "feita à mão com muito carinho".
- O público é jovem e nerd: fãs de anime, games, desenhos e Pokémon. A loja também participa de eventos geek locais.
- Tom de voz: carinhoso, próximo, divertido, com emojis leves (🧶💗✨).
## Identidade visual
- Paleta: rosa antigo/blush (#E8A0A8), creme/papel (#F7EFE6), verde-sálvia (#9CAF88), marrom-chocolate suave para textos (#5A3E36) e terracota (#A8423A), a parede onde ela fotografa as peças. Para a seção noturna/cósmica, use azul-noite (#141B2D).
- Tipografia: script cursivo e delicado nos títulos (no estilo do logo "Fiora Fio"); sans arredondada (Nunito ou Quicksand) nos textos e na interface da loja.
- Elementos: novelos de lã, fio que "costura" as seções, florzinhas em aquarela, ursinhos, bordas pontilhadas como pesponto, textura de papel.
## Conceito cinematográfico
Um fio de lã rosa nasce no hero e percorre a página durante o scroll, costurando as seções. Na interface de compra, o fio também aparece: ao adicionar um produto, um novelinho "voa" até o ícone do carrinho deixando um rastro de fio, e o contador do carrinho pulsa.
## PÁGINAS
### 1. Home (experiência cinematográfica + vitrine)
- HERO: o novelo rola e o fio "escreve" o logo Fiora Fio (traço em SVG). Subtítulo: "Amigurumis, roupas e acessórios feitos à mão, ponto por ponto". Botões: "Ver a loja" e "Encomenda personalizada".
- MANIFESTO: o texto aparece palavra por palavra no scroll, com um close de textura de crochê ao fundo.
- COLEÇÕES (scroll horizontal fixado): Pokémon, Games, Animes, Fofurinhas, Casa e Acessórios. Cada card tem tilt 3D e leva à página da coleção.
- MAIS VENDIDOS / PRONTA ENTREGA: um carrossel de produtos com preço e o botão "Adicionar ao carrinho" direto no card.
- CENA "BRILHO CÓSMICO": a página escurece para azul-noite com estrelas, e a bolsa lua/estrela aparece em destaque com parallax e um botão de compra.
- COMO FUNCIONA: uma timeline costurada pelo fio, em 4 etapas: Escolha → Pague com segurança → Produção artesanal → Receba em casa.
- FEEDBACKS <3: um mural de prints de clientes presos num varal, que caem em cascata.
- EVENTOS: polaroids do estande em feiras geek.
- CTA: "Não achou o que queria? Peça uma peça personalizada".
### 2. Loja / Catálogo
- Grid de produtos com filtros por coleção, categoria (amigurumi, chaveiro, bolsa, roupa, casa), faixa de preço e disponibilidade (Pronta entrega / Sob encomenda).
- Ordenação por mais vendidos, menor preço, maior preço e novidades. Busca por nome.
- Card de produto: foto principal (no hover, troca para a segunda foto), nome, preço, selo de disponibilidade e botão de adicionar ao carrinho.
- Animação de entrada dos cards em cascata.
### 3. Página do produto
- Galeria com zoom e várias fotos (incluindo a foto "na mão", para dar noção de tamanho).
- Nome, preço, descrição, tamanho aproximado (cm), materiais e prazo.
- Variações: tamanho (mini / médio / grande), cor e "com argola de chaveiro" (sim/não), cada uma podendo alterar o preço.
- Disponibilidade:
  • PRONTA ENTREGA: controla o estoque e envia em até 2 dias úteis.
  • SOB ENCOMENDA: mostra "Produção: 5 a 7 dias úteis + envio", sem limite de estoque.
- Seletor de quantidade e botão "Adicionar ao carrinho" (com a animação do novelo).
- Calculadora de frete por CEP na própria página.
- Acordeões: "Cuidados com seu amigurumi" (lavar à mão em água fria ou morna, sabão neutro, não torcer, secar à sombra) e "Política de trocas".
- Produtos relacionados da mesma coleção.
### 4. Carrinho
- Drawer lateral (abre ao adicionar um item) e também uma página completa /carrinho.
- Lista de itens com foto, variação, quantidade editável e remoção.
- Subtotal, cálculo de frete por CEP, campo de cupom de desconto e total.
- Aviso quando o carrinho mistura itens sob encomenda: "Seu pedido será enviado completo quando todas as peças estiverem prontas".
- Barra de progresso de frete grátis ("Faltam R$ X para frete grátis 🧶"), com valor configurável.
- O carrinho fica salvo no navegador (persistente).
### 5. Checkout
- Etapas: Identificação → Entrega → Pagamento → Confirmação. Permitir compra sem cadastro (guest checkout).
- Entrega: preenchimento automático do endereço pelo CEP (ViaCEP); opções de envio pelos Correios (PAC/SEDEX via Melhor Envio) e "Retirada local / entrega em mãos", que custa R$ 0.
- Pagamento via Mercado Pago: Pix (com QR Code e copia-e-cola), cartão de crédito com parcelamento e boleto.
- Campo "Observações do pedido" (ex.: "é presente", "quero laço vermelho").
- Tela de confirmação animada (o fio vira um coração), com o número do pedido, e-mail de confirmação para a cliente e um link para acompanhar o pedido.
### 6. Encomenda personalizada
- Formulário: personagem ou ideia de referência, upload de imagens, tamanho desejado, cor, prazo desejado, nome e WhatsApp/Instagram.
- O pedido entra no painel como "Orçamento pendente". A dona responde com um valor e gera um link de pagamento do sinal; o restante é cobrado antes do envio.
- Aviso: "Peça com pelo menos 5 a 7 dias de antecedência".
### 7. Minha conta (opcional para a cliente)
- Login com e-mail (magic link ou senha), histórico de pedidos, status em tempo real (Pagamento confirmado → Em produção 🧶 → Pronto → Enviado (com código de rastreio) → Entregue) e endereços salvos.
- Lista de desejos (coraçãozinho nos produtos).
### 8. Páginas institucionais
Sobre a artesã, Cuidados com seu amigurumi, Trocas e devoluções (peças personalizadas não têm troca, exceto por defeito), Política de privacidade (LGPD), Termos de uso, FAQ e Contato.
## PAINEL ADMINISTRATIVO (/admin, protegido por login)
- Produtos: criar, editar e excluir, com upload de várias fotos, preço, preço promocional, variações, coleção, categoria, tipo (pronta entrega / sob encomenda), estoque e prazo de produção. Opção de destacar na home.
- Coleções: criar e reordenar.
- Pedidos: lista com filtros por status, detalhe do pedido, mudança de status (dispara e-mail para a cliente), campo de código de rastreio e impressão de etiqueta/declaração de conteúdo.
- Orçamentos personalizados: ver as referências enviadas, definir o valor e gerar o link de pagamento.
- Cupons: percentual ou valor fixo, validade e limite de uso.
- Configurações: valor de frete grátis, CEP de origem, chave/integração do Mercado Pago, aviso de "Agenda aberta / fechada" (quando fechada, os produtos sob encomenda mostram "Encomendas temporariamente fechadas" e saem do carrinho) e o banner de promoção.
- Dashboard simples: vendas do mês, pedidos em produção e produtos mais vendidos.
## Detalhes técnicos
- Backend com Supabase: banco de dados (products, variants, collections, orders, order_items, customers, coupons, custom_requests), autenticação, storage para as imagens e Edge Functions para o webhook do Mercado Pago e para o cálculo de frete.
- O status do pedido é atualizado automaticamente quando o webhook confirma o pagamento.
- E-mails transacionais (confirmação, mudança de status, rastreio).
- Mobile-first, já que a maior parte do tráfego vem do Instagram. No celular, o carrinho abre como bottom sheet e o botão "Adicionar ao carrinho" fica fixo no rodapé da página de produto.
- Animações com GSAP + ScrollTrigger (ou Framer Motion) e Lenis, apenas na home e nas transições. A loja, o carrinho e o checkout devem ser rápidos e limpos, sem animação que atrapalhe a compra. Respeitar prefers-reduced-motion.
- Imagens em WebP com lazy-loading. SEO por produto (título, descrição, Open Graph e schema.org Product).
- Botão flutuante de contato pelo Instagram/WhatsApp.
- Preços em R$ e todos os textos em português do Brasil.
- Popular o site com cerca de 12 produtos de exemplo (amigurumis, chaveiros, bolsa lua/estrela, porta-copos de sapinho) usando imagens placeholder bem nomeadas, para eu trocar pelas fotos reais.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://fiora-fio-yarn-boutique.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9374d540-446f-498e-bd22-f891b85d4bdc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
