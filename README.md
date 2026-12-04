# Feitos Caseiros da Márcia Leite

Site da confeitaria caseira da Márcia Leite (Parobé/RS). Mostra bolos, tortas, doces e salgados, e cada produto tem um botão que abre o WhatsApp com o nome do produto já escrito na mensagem. A Márcia cadastra os produtos sozinha no painel `/admin`.

**Stack:** Next.js 15 (App Router) · Tailwind CSS 4 · Supabase (banco, login e fotos) · Vercel.

## Funcionalidades

| Área | O que faz |
|------|-----------|
| Início | Capa com fotos, categorias, destaques, “Como encomendar”, “Sobre a Márcia” e chamada final |
| Cardápio (`/cardapio`) | Filtro por categoria (`?categoria=bolos`), busca e estado vazio com chamada para o WhatsApp |
| Produto (`/produto/[slug]`) | Foto, descrição, preço ou “Sob encomenda”, botão **Encomendar pelo WhatsApp** e produtos relacionados |
| WhatsApp | Abre `wa.me/<número>` com a mensagem “Olá, Márcia! Vi no site e gostaria de encomendar: *Produto*…”. Também há um botão flutuante em todas as páginas |
| Painel (`/admin`) | Login; cadastro, edição e exclusão de produtos com foto comprimida no navegador; botões de ocultar, destacar e reordenar; tela de ajustes (WhatsApp, Instagram, cidade, texto Sobre) e troca de senha |
| SEO | Metadados, Open Graph (`public/og.jpg`), JSON-LD `Bakery` e `Product`, `sitemap.xml` e `robots.txt` |

## 1. Configurar o Supabase (uma vez)

1. No painel do Supabase, abra **SQL Editor**, cole todo o arquivo [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**. O script cria as tabelas, a segurança (RLS) e o bucket de fotos `product-images`. Pode ser executado de novo sem problema.
2. Em **Authentication → Sign In / Providers → Email**, desative **Allow new users to sign up**. Assim ninguém consegue criar conta no painel.
3. Em **Authentication → Users → Add user → Create new user**, crie o e-mail e a senha da Márcia. Marque **Auto Confirm User**.
4. **Senha esquecida:** a agência redefine em **Authentication → Users → … → Send password recovery** ou define uma nova senha direto no dashboard. A Márcia pode trocar a própria senha em **Ajustes**.

## 2. Rodar localmente

```bash
cp .env.example .env.local   # preencha URL e chave publishable
npm install
npm run dev                  # http://localhost:3000
npm test                     # testes (Vitest)
```

## 3. Publicar na Vercel

1. Importe o repositório na Vercel.
2. Em **Environment Variables**, cadastre:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://egjjewqlbnrptrzqdoqp.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = chave **publishable** (nunca use a `service_role`)
   - `NEXT_PUBLIC_SITE_URL` = domínio final, ex.: `https://feitoscaseirosmarcialeite.com.br`
3. Faça o deploy.

## Guia rápido para a Márcia

1. Acesse **seusite.com.br/admin** e entre com seu e-mail e senha.
2. Toque em **➕ Novo**, escolha ou tire a foto, escreva o nome e a descrição, escolha a categoria e toque em **Cadastrar produto**.
3. Na lista de produtos:
   - **👁️ Visível / 🙈 Oculto** esconde um produto sem apagar.
   - **⭐ Destaque** coloca o produto na página inicial.
   - **▲ ▼** muda a ordem dos produtos.
4. Em **⚙️ Ajustes**, você troca o número do WhatsApp, o Instagram, o texto “Sobre” e a senha.

As mudanças aparecem no site na hora.

## Estrutura

```
src/
  app/            páginas (site público, /admin, /api/revalidate, sitemap, robots)
  components/     componentes do site e do painel (admin/)
  lib/            whatsapp, categorias, slug, dados (Supabase), compressão de imagem
supabase/schema.sql
public/fotos/     fotos reais da Márcia usadas na capa, nas categorias e na galeria
```

> As fotos em `public/fotos/` foram recortadas de prints do Instagram e por isso têm baixa resolução. Recomendamos trocá-las pelas fotos originais.
