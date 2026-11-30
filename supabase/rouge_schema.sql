-- ============================================================================
-- ROUGE CEBU — SUPABASE POSTGRES SCHEMA (PHP CURRENCY + GOOGLE KEYHOLDER AUTH)
-- Safe to run on project qjjscoogjvgzepdkgxmx (uses rouge_* prefix so existing
-- public.profiles is reused and existing clothing tables remain untouched).
-- ============================================================================

-- 1. SPIRITS VAULT CATALOG (18 SKUs + Crystal Ice + Private Cellar Flight)
create table if not exists public.rouge_products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  category text not null check (
    category in (
      'Bottled Cocktails',
      'Rare Spirits',
      'Club Packs',
      'Zero-Proof',
      'Bartender Essential',
      'Cellar Invitation'
    )
  ),
  abv text not null default '0.0% ABV',
  volume text not null default '500ML',
  tag text not null default '',
  price_php integer not null check (price_php >= 0),
  image_path text not null,
  hover_image_path text,
  thumb_path text,
  ritual_notes text,
  sonic_pairing text,
  gauges jsonb not null default '{"smoky":0,"bitter":0,"citrus":0,"botanical":0}'::jsonb,
  is_featured_wide boolean not null default false,
  badge text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_products_category_active
  on public.rouge_products (category, is_active);

alter table public.rouge_products enable row level security;

drop policy if exists "Public can read active rouge products" on public.rouge_products;
create policy "Public can read active rouge products"
  on public.rouge_products
  for select
  to anon, authenticated
  using (is_active = true);

-- 2. SYNCED BAR TAB (1 active tab per signed-in Google Keyholder)
create table if not exists public.rouge_bar_tabs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  fulfillment_mode text not null default 'delivery' check (fulfillment_mode in ('delivery', 'pickup')),
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.rouge_bar_tabs enable row level security;

drop policy if exists "Users read own bar tab" on public.rouge_bar_tabs;
create policy "Users read own bar tab"
  on public.rouge_bar_tabs
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own bar tab" on public.rouge_bar_tabs;
create policy "Users insert own bar tab"
  on public.rouge_bar_tabs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own bar tab" on public.rouge_bar_tabs;
create policy "Users update own bar tab"
  on public.rouge_bar_tabs
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own bar tab" on public.rouge_bar_tabs;
create policy "Users delete own bar tab"
  on public.rouge_bar_tabs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. SETTLED BAR TAB ORDERS (Real-money PHP totals)
create table if not exists public.rouge_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  guest_email text,
  fulfillment_mode text not null check (fulfillment_mode in ('delivery', 'pickup')),
  items jsonb not null default '[]'::jsonb,
  subtotal_php integer not null check (subtotal_php >= 0),
  delivery_fee_php integer not null default 0 check (delivery_fee_php >= 0),
  total_php integer not null check (total_php >= 0),
  age_confirmed_21 boolean not null check (age_confirmed_21 = true),
  status text not null default 'confirmed' check (
    status in ('confirmed', 'preparing', 'out_for_delivery', 'served', 'cancelled')
  ),
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_orders_user_id
  on public.rouge_orders (user_id, created_at desc);

alter table public.rouge_orders enable row level security;

drop policy if exists "Authenticated users view own orders" on public.rouge_orders;
create policy "Authenticated users view own orders"
  on public.rouge_orders
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Anyone can place a 21+ bar tab order" on public.rouge_orders;
create policy "Anyone can place a 21+ bar tab order"
  on public.rouge_orders
  for insert
  to anon, authenticated
  with check (
    age_confirmed_21 = true
    and (user_id is null or (select auth.uid()) = user_id)
  );

-- 4. VELVET ROPE MIDNIGHT TABLE RESERVATIONS
create table if not exists public.rouge_table_reservations (
  id uuid primary key default gen_random_uuid(),
  pass_code text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  guest_name text not null,
  guest_contact text not null,
  event_night text not null,
  party_size text not null,
  table_zone text not null check (table_zone in ('MAIN FLOOR', 'BOOTH', 'PRIVATE CELLAR')),
  min_spend_php integer not null check (min_spend_php >= 0),
  preordered_bottle_skus text[] not null default '{}',
  status text not null default 'confirmed' check (
    status in ('pending', 'confirmed', 'seated', 'cancelled')
  ),
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_reservations_user_id
  on public.rouge_table_reservations (user_id, created_at desc);

create index if not exists idx_rouge_reservations_night
  on public.rouge_table_reservations (event_night, status);

alter table public.rouge_table_reservations enable row level security;

drop policy if exists "Users read own table reservations" on public.rouge_table_reservations;
create policy "Users read own table reservations"
  on public.rouge_table_reservations
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Anyone can submit a table reservation" on public.rouge_table_reservations;
create policy "Anyone can submit a table reservation"
  on public.rouge_table_reservations
  for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

-- 5. CONCIERGE REQUESTS (Guestlist, Private Cellar Tasting, Keyholder Lockers)
create table if not exists public.rouge_concierge_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  request_type text not null check (
    request_type in ('guestlist', 'cellar_tasting', 'keyholder_locker', 'private_buyout')
  ),
  event_context text not null,
  full_name text not null,
  email text not null,
  social_handle text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'waitlisted', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_concierge_user_id
  on public.rouge_concierge_requests (user_id, created_at desc);

alter table public.rouge_concierge_requests enable row level security;

drop policy if exists "Users read own concierge requests" on public.rouge_concierge_requests;
create policy "Users read own concierge requests"
  on public.rouge_concierge_requests
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Anyone can submit concierge request" on public.rouge_concierge_requests;
create policy "Anyone can submit concierge request"
  on public.rouge_concierge_requests
  for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

-- 6. SECRET COCKTAIL DROPS NEWSLETTER SUBSCRIBERS
create table if not exists public.rouge_secret_drops (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'footer_form',
  created_at timestamptz not null default now()
);

alter table public.rouge_secret_drops enable row level security;

drop policy if exists "Anyone can subscribe to secret drops" on public.rouge_secret_drops;
create policy "Anyone can subscribe to secret drops"
  on public.rouge_secret_drops
  for insert
  to anon, authenticated
  with check (position('@' in email) > 1);
