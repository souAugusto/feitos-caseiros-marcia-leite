# Site Feitos Caseiros da Márcia Leite — Design

## Intenção
Vitrine online da confeitaria caseira da Márcia Leite (Parobé/RS). Clientes veem bolos,
tortas, doces e salgados e encomendam pelo WhatsApp já citando o produto. A Márcia cadastra
os produtos sozinha num painel admin, pelo celular.

## Objetivos
- Catálogo por categoria (Bolos, Tortas, Doces, Salgados) com busca.
- Botão "Encomendar pelo WhatsApp" por produto, com mensagem pré-preenchida.
- Painel admin: login, CRUD de produtos (foto, título, descrição, categoria, preço opcional,
  destaque, ativo, ordem) e configurações (WhatsApp, Instagram, texto Sobre).
- SEO local (JSON-LD Bakery, sitemap, robots, Open Graph).

## Não-objetivos
Pagamento online, carrinho, cadastro de clientes, avaliações.

## Anti-objetivos
- Painel difícil de usar no celular.
- Qualquer pessoa conseguir alterar produtos.
- Depoimentos ou dados inventados.

## Abordagens
1. **Next.js (App Router) + Supabase + Vercel** — escolhida: SSR/ISR bom para SEO, otimização
   de imagem, deploy simples.
2. Vite SPA + Supabase — mais simples, SEO pior.
3. HTML estático — sem painel admin real.

## Decisões
- Supabase projeto `egjjewqlbnrptrzqdoqp` (conta separada do cliente). Schema aplicado
  manualmente via SQL Editor (`supabase/schema.sql`).
- Tabelas `products`, `settings` (linha única). Bucket público `product-images`.
- RLS: leitura pública de produtos ativos e settings; escrita só para `authenticated`.
  Cadastro público desativado no Auth; usuário admin criado no dashboard.
- Fotos comprimidas no navegador (máx. 1600px, WebP) antes do upload.
- WhatsApp padrão 5551995845167 (lido da logo), editável no painel.
- Identidade: rosa da logo (#d6336c), creme, tipografia script (Dancing Script) + Nunito.

## Deixado para o implementador
Layout detalhado, microcopy, animações.
