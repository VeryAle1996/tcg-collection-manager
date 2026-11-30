-- TCG Collection Manager — schema iniziale
-- Eseguire una sola volta nel SQL Editor del progetto Supabase.

create extension if not exists pgcrypto;

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_code text,
  game text not null,
  item_type text not null default 'Carta' check (item_type in ('Carta','Sealed','Accessorio','Altro')),
  name text not null,
  set_name text,
  variant text,
  language text,
  condition text,
  quantity integer not null default 1 check (quantity >= 0),
  unit_cost numeric(12,2) not null default 0 check (unit_cost >= 0),
  location text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cardmarket_products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  inventory_item_id uuid references public.inventory_items(id) on delete set null,
  game text not null,
  cardmarket_game_id bigint not null,
  cardmarket_product_id bigint not null,
  language text,
  variant text,
  created_at timestamptz not null default now(),
  unique (user_id, cardmarket_game_id, cardmarket_product_id)
);

create table if not exists public.price_snapshots (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  cardmarket_product_id bigint not null,
  game text not null,
  captured_at timestamptz not null default now(),
  trend numeric(12,2),
  average numeric(12,2),
  low numeric(12,2),
  average_1d numeric(12,2),
  average_7d numeric(12,2),
  average_30d numeric(12,2),
  quantity integer not null default 1,
  total_trend_value numeric(14,2)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  inventory_item_id uuid references public.inventory_items(id) on delete set null,
  transaction_date date not null default current_date,
  transaction_type text not null check (transaction_type in ('Acquisto','Vendita','Carico','Scarico','Rettifica')),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  total numeric(14,2) generated always as (quantity * unit_price) stored,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists inventory_items_user_idx on public.inventory_items(user_id);
create index if not exists inventory_items_name_idx on public.inventory_items(user_id, name);
create index if not exists cardmarket_products_user_idx on public.cardmarket_products(user_id);
create index if not exists price_snapshots_product_date_idx on public.price_snapshots(user_id, cardmarket_product_id, captured_at desc);
create index if not exists transactions_user_date_idx on public.transactions(user_id, transaction_date desc);

alter table public.inventory_items enable row level security;
alter table public.cardmarket_products enable row level security;
alter table public.price_snapshots enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "Users manage own inventory" on public.inventory_items;
create policy "Users manage own inventory" on public.inventory_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own Cardmarket products" on public.cardmarket_products;
create policy "Users manage own Cardmarket products" on public.cardmarket_products
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own price snapshots" on public.price_snapshots;
create policy "Users manage own price snapshots" on public.price_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Users manage own transactions" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
