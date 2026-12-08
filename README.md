# Fiora Fio — Ateliê de crochê

**🔗 Acesse a loja:** [https://fiora-fio-yarn-boutique.lovable.app](https://fiora-fio-yarn-boutique.lovable.app)

Loja artesanal de crochê (amigurumis, roupas e acessórios) feita à mão por **Ana Beatriz** (@aana._.bia). Instagram da loja: [@fiorafio_](https://instagram.com/fiorafio_).

Marca fofa, afetiva e geek para um público jovem nerd (anime, games, desenhos, Pokémon). Tom carinhoso, textos em português do Brasil e preços em R$.

## Como a venda funciona

Não há checkout em etapas, pagamento online nem conta de cliente:

1. A cliente monta a **cestinha** (drawer lateral e página `/carrinho`), salva no aparelho, com variações, quantidades e subtotal.
2. Ao finalizar, preenche um formulário curto (nome, cidade/bairro, forma de entrega — Retirada / Entrega em mãos / Envio pelos Correios — e observações).
3. O pedido é salvo no servidor (`createWhatsappOrderFn`, preços recalculados no servidor) com código curto `FF-####` e status `enviado_whatsapp` (“Novo” no painel).
4. A mensagem do pedido abre no WhatsApp da loja, com itens, variações, prazo de produção dos itens sob encomenda, subtotal e dados da entrega.
5. Frete e pagamento (**Pix**) são combinados na conversa. A agenda de encomendas pode ser fechada no painel: peças sob encomenda ficam com o botão desativado (“Encomendas fechadas no momento”), validado também no servidor.

A **encomenda personalizada** (`/encomenda`) usa formulário com ideia/personagem, tamanho, cores, prazo, observações e **link** de imagem de referência (sem upload de arquivo). A solicitação é salva em `custom_requests` e a mesma ideia abre no WhatsApp.

## Páginas

- **Home** — abertura editorial “fios em movimento” em canvas (protótipo preservado em `src/components/threads/`), manifesto, coleções, queridinhas em destaque, “como funciona” em 4 etapas, feedbacks (mural aguardando prints reais), eventos (aguardando fotos) e chamada para encomenda.
- **Loja** (`/loja`) — filtros por coleção, categoria, disponibilidade e faixa de preço, busca sem acento/caixa, ordenação (mais vendidos, menor/maior preço, novidades), tudo sincronizado na URL.
- **Produto** (`/produto/$slug`) — galeria com zoom, variações de tamanho/cor/argola com preço, pronta entrega × sob encomenda, quantidade, cuidados/trocas e relacionados. SEO por produto (título, descrição, Open Graph com a foto real e schema.org `Product`) via loader.
- **Institucionais** — `/sobre`, `/cuidados`, `/trocas`, `/faq`, `/privacidade` (LGPD), `/termos` e `/contato`.
- **Legado** — `/checkout` redireciona para `/carrinho` e `/conta` para a home.

## Painel administrativo (`/admin`, login de admin)

- **Produtos:** criar/editar nome, slug, fotos (upload múltiplo, URL, reordenar/remover), preço e promoção, coleção, categoria, disponibilidade, estoque, prazo de produção, tamanho, materiais, variações, destaque e ativar/desativar.
- **Coleções:** criar, editar (nome, slug, emoji, descrição, foto, ordem) e excluir.
- **Pedidos:** lista dos pedidos do WhatsApp com status (Novo → Combinado → Pago → Em produção → Pronto → Enviado → Entregue / Cancelado) e código de rastreio.
- **Orçamentos:** solicitações de encomenda personalizada com status, valor e anotações internas.
- **Configurações:** WhatsApp da loja, agenda aberta/fechada, aviso no topo, valor de frete grátis e CEP de origem (privado — nunca exposto publicamente; a leitura pública usa server function que retorna só whatsapp, agenda, aviso e frete grátis).

## Tecnologia

- TanStack Start (SSR) + React 19 + Vite, Tailwind CSS 4, shadcn/ui (Radix).
- Supabase (Postgres + Auth + Storage) — schema/policies são gerenciados pelo Lovable; este repo não versiona migrations de schema.
- Server functions (`src/lib/*.functions.ts`) para pedidos, configurações e orçamentos, com service-role **apenas no servidor** e checagem de admin em `user_roles`.
- Testes com Vitest (`npm test`), lint com ESLint + Prettier (`npm run lint`).

## Desenvolvimento local

```sh
npm install   # ou bun install — package-lock.json é ignorado de propósito
cp .env.example .env   # ajustar VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
npm test && npm run build
```

> O `.env` versionado contém **somente** a URL e a chave publicável (`sb_publishable_…`) do Supabase — o build do Lovable depende dele e essa chave é segura no browser por design (a proteção é o RLS). **Nunca** coloque `SUPABASE_SERVICE_ROLE_KEY` nele: ela existe só no ambiente do servidor. Arquivos `.env.local` ficam fora do repo.

## Pendências conhecidas (fora do código)

- **WhatsApp da loja:** configurado `(21) 98205-9526` como padrão no código (`FALLBACK_WHATSAPP` em `src/lib/fiora.ts`); em *Admin → Configurações* a Ana pode trocar — o valor do banco tem precedência sobre o padrão.
- **Peças do ateliê:** a identificação real por personagem/coleção/categoria já está aplicada na exibição (nome provisório “Peça do ateliê nº NN” no banco → nome real no site, fotos duplicadas da mesma peça juntadas na galeria e anúncios duplicados ocultos). Os **preços** dessas peças seguem provisórios (R$ 59,90) até a Ana ajustar no painel — ao renomear no banco, o nome real do painel passa a valer.
- **Bolsa Lua & Estrela:** sem foto real da peça nas fotos enviadas, a seção foi removida da home até a foto existir e o produto ser criado no painel.
- **Feedbacks/eventos:** fotos reais ainda não foram enviadas; persistir fotos exige tabelas novas (schema via Lovable).

---

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://fiora-fio-yarn-boutique.lovable.app

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.
