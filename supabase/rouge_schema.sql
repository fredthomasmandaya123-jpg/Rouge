-- ============================================================================
-- ROUGE CEBU — FULL-STACK SUPABASE POSTGRES SCHEMA
-- PHP CURRENCY + GOOGLE KEYHOLDER AUTH + ROUGE COMMAND ADMIN OPS + RLS/JWT
-- Safe to run on project qjjscoogjvgzepdkgxmx (uses rouge_* prefix so existing
-- public.profiles is reused and other tables remain untouched).
-- ============================================================================

-- 1. SPIRITS VAULT CATALOG (SKUs + Crystal Ice + Private Cellar Flight)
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
  stock_qty integer not null default 12 check (stock_qty >= 0),
  glow_hex text not null default '#D49B4B',
  image_path text not null default '',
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
  using (
    is_active = true
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins insert rouge products" on public.rouge_products;
create policy "Admins insert rouge products"
  on public.rouge_products
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins update rouge products" on public.rouge_products;
create policy "Admins update rouge products"
  on public.rouge_products
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins delete rouge products" on public.rouge_products;
create policy "Admins delete rouge products"
  on public.rouge_products
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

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

-- 3. SETTLED BAR TAB ORDERS (Real-money PHP totals + Kanban dispatch)
create table if not exists public.rouge_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text,
  customer_email text,
  customer_avatar text,
  guest_email text,
  fulfillment_mode text not null check (fulfillment_mode in ('delivery', 'pickup')),
  destination_label text not null default 'Cebu City (60-Min Chilled)',
  items jsonb not null default '[]'::jsonb,
  has_crystal_ice boolean not null default false,
  subtotal_php integer not null check (subtotal_php >= 0),
  delivery_fee_php integer not null default 0 check (delivery_fee_php >= 0),
  total_php integer not null check (total_php >= 0),
  payment_method text not null default 'GCASH',
  payment_status text not null default 'PAID' check (payment_status in ('PAID', 'PENDING', 'REFUNDED')),
  dispatch_status text not null default 'NEW' check (dispatch_status in ('NEW', 'POURING', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED')),
  age_confirmed_21 boolean not null check (age_confirmed_21 = true),
  status text not null default 'confirmed' check (
    status in ('confirmed', 'preparing', 'out_for_delivery', 'served', 'cancelled')
  ),
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_orders_user_id
  on public.rouge_orders (user_id, created_at desc);

create index if not exists idx_rouge_orders_dispatch
  on public.rouge_orders (dispatch_status, created_at desc);

alter table public.rouge_orders enable row level security;

drop policy if exists "Authenticated users view own orders" on public.rouge_orders;
create policy "Authenticated users view own orders"
  on public.rouge_orders
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Anyone can place a 21+ bar tab order" on public.rouge_orders;
create policy "Anyone can place a 21+ bar tab order"
  on public.rouge_orders
  for insert
  to anon, authenticated
  with check (
    age_confirmed_21 = true
    and (user_id is null or (select auth.uid()) = user_id)
  );

drop policy if exists "Admins update rouge orders" on public.rouge_orders;
create policy "Admins update rouge orders"
  on public.rouge_orders
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 4. VELVET ROPE MIDNIGHT TABLE RESERVATIONS
create table if not exists public.rouge_table_reservations (
  id uuid primary key default gen_random_uuid(),
  pass_code text not null unique,
  table_code text not null default 'B1',
  user_id uuid references auth.users (id) on delete set null,
  guest_name text not null,
  guest_contact text not null default '',
  event_night text not null,
  party_size text not null,
  table_zone text not null check (table_zone in ('MAIN FLOOR', 'BOOTH', 'PRIVATE CELLAR')),
  min_spend_php integer not null check (min_spend_php >= 0),
  current_spend_php integer not null default 0 check (current_spend_php >= 0),
  preordered_bottle_skus text[] not null default '{}',
  status text not null default 'confirmed' check (
    status in ('pending', 'confirmed', 'seated', 'cancelled', 'AVAILABLE', 'RESERVED', 'OCCUPIED', 'CLOSED')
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
  using (
    (select auth.uid()) = user_id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Anyone can submit a table reservation" on public.rouge_table_reservations;
create policy "Anyone can submit a table reservation"
  on public.rouge_table_reservations
  for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

drop policy if exists "Admins manage table reservations" on public.rouge_table_reservations;
create policy "Admins manage table reservations"
  on public.rouge_table_reservations
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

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
  using (
    (select auth.uid()) = user_id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Anyone can submit concierge request" on public.rouge_concierge_requests;
create policy "Anyone can submit concierge request"
  on public.rouge_concierge_requests
  for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

drop policy if exists "Admins update concierge requests" on public.rouge_concierge_requests;
create policy "Admins update concierge requests"
  on public.rouge_concierge_requests
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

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

drop policy if exists "Admins read secret drops subscribers" on public.rouge_secret_drops;
create policy "Admins read secret drops subscribers"
  on public.rouge_secret_drops
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 7. ROUGE COMMAND — GLOBAL CLUB & STOREFRONT SETTINGS
create table if not exists public.rouge_settings (
  id text primary key default 'global',
  doors_open boolean not null default true,
  header_banner text not null default 'TONIGHT: DOORS 22:00 • 21+ • CEBU',
  marquee_text text not null default 'NO FLASH • GOOD ICE • LATE HOURS • FRIDAY: DJ KENJI SATO • SATURDAY: VINYL SESSION • ',
  cutscene_mode text not null default 'ENABLED' check (cutscene_mode in ('ENABLED', 'FAST_FADE', 'DISABLED')),
  accepting_deliveries boolean not null default true,
  free_delivery_threshold_php integer not null default 5100 check (free_delivery_threshold_php >= 0),
  delivery_fee_php integer not null default 150 check (delivery_fee_php >= 0),
  vip_table_min_php integer not null default 22330 check (vip_table_min_php >= 0),
  payment_gcash boolean not null default true,
  payment_card boolean not null default true,
  payment_cod boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.rouge_settings (id) values ('global') on conflict (id) do nothing;

alter table public.rouge_settings enable row level security;

drop policy if exists "Public reads rouge settings" on public.rouge_settings;
create policy "Public reads rouge settings"
  on public.rouge_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins insert rouge settings" on public.rouge_settings;
create policy "Admins insert rouge settings"
  on public.rouge_settings
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins update rouge settings" on public.rouge_settings;
create policy "Admins update rouge settings"
  on public.rouge_settings
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 8. ROUGE COMMAND — NIGHTCLUB EVENTS & DJ LINEUP
create table if not exists public.rouge_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  dj_name text not null,
  event_date text not null,
  door_time text not null default '22:00',
  min_spend_php integer not null default 22330 check (min_spend_php >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_events_active
  on public.rouge_events (is_active, is_featured);

alter table public.rouge_events enable row level security;

drop policy if exists "Public reads active rouge events" on public.rouge_events;
create policy "Public reads active rouge events"
  on public.rouge_events
  for select
  to anon, authenticated
  using (
    is_active = true
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins insert rouge events" on public.rouge_events;
create policy "Admins insert rouge events"
  on public.rouge_events
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins update rouge events" on public.rouge_events;
create policy "Admins update rouge events"
  on public.rouge_events
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins delete rouge events" on public.rouge_events;
create policy "Admins delete rouge events"
  on public.rouge_events
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 9. ROUGE COMMAND — IMMUTABLE SECURITY & OPERATIONS AUDIT LOGS
create table if not exists public.rouge_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  category text not null,
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_rouge_audit_logs_created
  on public.rouge_audit_logs (created_at desc);

create index if not exists idx_rouge_audit_logs_category
  on public.rouge_audit_logs (category, created_at desc);

alter table public.rouge_audit_logs enable row level security;

drop policy if exists "Admins read rouge audit logs" on public.rouge_audit_logs;
create policy "Admins read rouge audit logs"
  on public.rouge_audit_logs
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins append rouge audit logs" on public.rouge_audit_logs;
create policy "Admins append rouge audit logs"
  on public.rouge_audit_logs
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Enable Supabase Realtime on live orders and settings
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rouge_orders'
    ) then
      alter publication supabase_realtime add table public.rouge_orders;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rouge_settings'
    ) then
      alter publication supabase_realtime add table public.rouge_settings;
    end if;
  end if;
end $$;
