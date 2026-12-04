-- =====================================================================
-- Feitos Caseiros da Márcia Leite — schema Supabase
-- Rode este arquivo inteiro no SQL Editor do projeto (pode rodar de novo).
-- =====================================================================

-- Produtos -------------------------------------------------------------
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null check (char_length(title) between 2 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  category    text not null check (category in ('bolos','tortas','doces','salgados')),
  price       text check (price is null or char_length(price) <= 60),
  image_url   text,
  image_path  text,
  featured    boolean not null default false,
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category, sort_order);
create index if not exists products_featured_idx on public.products (featured) where featured;

-- Configurações (linha única) -----------------------------------------
create table if not exists public.settings (
  id         smallint primary key default 1 check (id = 1),
  whatsapp   text not null default '5551995845167',
  instagram  text not null default 'feitos_caseiros_marcia_leite',
  about      text not null default '',
  city       text not null default 'Parobé - RS',
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

-- updated_at automático -----------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists settings_updated_at on public.settings;
create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- Segurança (RLS) ------------------------------------------------------
alter table public.products enable row level security;
alter table public.settings enable row level security;

drop policy if exists "produtos ativos são públicos" on public.products;
create policy "produtos ativos são públicos" on public.products
  for select to anon using (active);

drop policy if exists "admin lê todos os produtos" on public.products;
create policy "admin lê todos os produtos" on public.products
  for select to authenticated using (true);

drop policy if exists "admin insere produtos" on public.products;
create policy "admin insere produtos" on public.products
  for insert to authenticated with check (true);

drop policy if exists "admin altera produtos" on public.products;
create policy "admin altera produtos" on public.products
  for update to authenticated using (true) with check (true);

drop policy if exists "admin exclui produtos" on public.products;
create policy "admin exclui produtos" on public.products
  for delete to authenticated using (true);

drop policy if exists "configurações são públicas" on public.settings;
create policy "configurações são públicas" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "admin altera configurações" on public.settings;
create policy "admin altera configurações" on public.settings
  for update to authenticated using (true) with check (true);

-- Storage: bucket público de fotos ------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/webp','image/jpeg','image/png'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admin envia fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images');

-- remove() exige SELECT + DELETE para apagar de fato
drop policy if exists "admin lê fotos" on storage.objects;
create policy "admin lê fotos" on storage.objects
  for select to authenticated using (bucket_id = 'product-images');

drop policy if exists "admin altera fotos" on storage.objects;
create policy "admin altera fotos" on storage.objects
  for update to authenticated using (bucket_id = 'product-images');

drop policy if exists "admin exclui fotos" on storage.objects;
create policy "admin exclui fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images');

-- IMPORTANTE: em Authentication → Sign In / Providers → Email,
-- desative "Allow new users to sign up". Crie a usuária da Márcia em
-- Authentication → Users → Add user. Assim só ela consegue logar.
