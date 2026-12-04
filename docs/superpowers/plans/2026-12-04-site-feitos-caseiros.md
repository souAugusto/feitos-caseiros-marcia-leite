# Site Feitos Caseiros da Márcia Leite — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vitrine de bolos, tortas, doces e salgados com pedido via WhatsApp por produto e painel admin para cadastro.

**Architecture:** Next.js App Router; páginas públicas renderizadas no servidor com revalidação (ISR 60s) lendo Supabase com a chave publishable; painel `/admin` client-side autenticado por Supabase Auth; RLS garante que só usuário logado escreve.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, @supabase/ssr + @supabase/supabase-js, Vitest, Playwright (verificação visual).

**Spec:** `docs/superpowers/specs/2026-12-04-site-feitos-caseiros-design.md`

## Global Constraints
- Supabase URL `https://egjjewqlbnrptrzqdoqp.supabase.co`, chave publishable `sb_publishable_EhR9-ZGZ_YRxqFI_zpxEXQ_VYKb0oc1` via `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Nunca usar service_role.
- WhatsApp padrão `5551995845167`.
- Categorias fixas (slug → rótulo): `bolos` Bolos, `tortas` Tortas, `doces` Doces, `salgados` Salgados.
- Cores: rosa `#d6336c`, rosa claro `#fce4ec`, creme `#fffaf5`, chocolate `#5b3a29`. Fontes: Dancing Script (títulos), Nunito (texto).
- Todo texto em pt-BR. Nada de depoimentos inventados.

## Review Focus
- Número digitado com máscara "(51) 99584-5167" ou sem DDI → link wa.me usa só dígitos com prefixo 55.
- Título com acento/emoji/“&” → mensagem do WhatsApp chega íntegra (URL-encoded).
- Foto de celular de 8–12 MB → comprimida para ≤1600px WebP antes do upload; formato não suportado (HEIC fora do Safari) → mensagem de erro clara.
- Catálogo vazio ou Supabase fora do ar / env ausente → páginas renderizam estado vazio amigável, sem quebrar build.
- Dois produtos com mesmo título → slugs únicos (sufixo curto).

---

### Task 1: Scaffold + utilitários puros

**Files:** Create `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `src/lib/whatsapp.ts`, `src/lib/categories.ts`, `src/lib/slug.ts`, `src/lib/__tests__/*.test.ts`

**Interfaces — Produces:**
- `normalizePhone(raw: string): string` — só dígitos; prefixa `55` se tiver 10–11 dígitos.
- `buildWhatsAppLink(phone: string, productTitle?: string): string` → `https://wa.me/<digits>?text=<encoded>`; com produto: `Olá, Márcia! Vi no site e gostaria de encomendar: *<título>*. Pode me passar mais informações?`; sem produto: `Olá, Márcia! Vi seu site e gostaria de fazer uma encomenda.`
- `CATEGORIES: {slug: CategorySlug; label: string; emoji: string; description: string}[]`, `type CategorySlug`, `isCategory(s: string): s is CategorySlug`
- `slugify(title: string): string` (remove acentos, minúsculo, hífens); `uniqueSlug(title: string): string` (slugify + `-` + 4 chars base36 aleatórios).

- [ ] Testes: `normalizePhone("(51) 99584-5167") === "5551995845167"`; `normalizePhone("5551995845167")` inalterado; link com título `"Bolo de Morango & Chocolate 🍓"` decodifica de volta para a mensagem exata; `slugify("Torta Holandesa Ção")==="torta-holandesa-cao"`; `uniqueSlug` de mesmo título 2x → diferentes, ambos começam com slugify.
- [ ] Rodar `npx vitest run` → FAIL; implementar; → PASS. Commit.

### Task 2: Supabase schema + camada de dados

**Files:** Create `supabase/schema.sql`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/types.ts`, `src/lib/data.ts`, `src/middleware.ts`

**Interfaces — Produces:**
- `type Product = {id: string; slug: string; title: string; description: string; category: CategorySlug; price: string|null; image_url: string|null; image_path: string|null; featured: boolean; active: boolean; sort_order: number; created_at: string}`
- `type Settings = {id: 1; whatsapp: string; instagram: string; about: string; city: string}`
- `getProducts(opts?: {category?: CategorySlug; featured?: boolean}): Promise<Product[]>`, `getProductBySlug(slug): Promise<Product|null>`, `getSettings(): Promise<Settings>` — capturam erro/env ausente e retornam `[]`/`null`/defaults.
- `createClient()` (browser) e `createServerSupabase()` (cookies).
- Schema: tabelas `products`, `settings` (check id=1, seed), trigger `updated_at`; RLS: select público `active` (autenticado vê todos); insert/update/delete `authenticated`; bucket `product-images` público com policies de escrita para `authenticated`.
- middleware: refresca sessão; `/admin/*` (exceto `/admin/login`) sem usuário → redirect `/admin/login`.

- [ ] Teste: `getSettings()` sem env retorna defaults com whatsapp `5551995845167`. FAIL → implementar → PASS. `npx tsc --noEmit` limpo. Commit.

### Task 3: Site público

**Files:** `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/cardapio/page.tsx`, `src/app/produto/[slug]/page.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/opengraph-image.tsx`, `src/components/{Header,Footer,WhatsAppFloat,ProductCard,CatalogBrowser,Logo}.tsx`

- Home: hero, categorias, destaques, "Como encomendar" (3 passos), sobre, CTA.
- Cardápio: `CatalogBrowser` client com filtro por categoria (`?categoria=`) e busca por título/descrição; estado vazio.
- Produto: foto, descrição, preço ou "Sob encomenda", botão WhatsApp com título; `generateMetadata`; 404 se não existe.
- JSON-LD `Bakery` no layout (Parobé, RS, BR, telefone, Instagram `feitos_caseiros_marcia_leite`).
- [ ] `npm run build` passa sem env e com env. Commit.

### Task 4: Painel admin

**Files:** `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/app/admin/produtos/novo/page.tsx`, `src/app/admin/produtos/[id]/page.tsx`, `src/app/admin/configuracoes/page.tsx`, `src/components/admin/{ProductForm,AdminNav}.tsx`, `src/lib/image.ts`

**Interfaces — Produces:** `compressImage(file: File, maxSize = 1600, quality = 0.82): Promise<Blob>` (canvas → `image/webp`; rejeita com mensagem pt-BR se não decodificar).
- Lista com miniatura, filtro por categoria, toggles ativo/destaque, ordem ↑↓, excluir (remove arquivo do storage).
- Form: foto (preview), título, categoria, descrição, preço opcional, destaque, ativo. Upload em `products/<uuid>.webp`.
- Configurações: whatsapp, instagram, texto sobre.
- Após salvar: `revalidatePath` via route handler `src/app/api/revalidate/route.ts` (exige sessão).
- [ ] `npm run build` + `npx tsc --noEmit` limpos. Commit.

### Task 5: Verificação + README

- [ ] Playwright: screenshots home/cardápio/produto/admin login (mobile + desktop), sem erros no console.
- [ ] README: setup Supabase (rodar `schema.sql`, desativar signup, criar usuário admin), env, deploy Vercel, uso do painel.
- [ ] Commit.
