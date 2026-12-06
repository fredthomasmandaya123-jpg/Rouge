-- ============================================================================
-- ROUGE — CLEAN 4-TABLE SUPABASE SCHEMA (WITH UNNECESSARY TABLE CLEANUP)
-- Paste & run in Supabase Dashboard -> SQL Editor to leave ONLY 4 clean tables:
--
-- [ profiles ] (1) ──< (many) [ orders ] (1) ──< (many) [ order_items ] (many) >── (1) [ products ]
-- ============================================================================

-- ----------------------------------------------------------------------------
-- STEP 1: REMOVE ALL UNNECESSARY TABLES (OLD BLOAT + UNUSED SCAFFOLD TABLES)
-- ----------------------------------------------------------------------------
drop table if exists public.rouge_audit_logs cascade;
drop table if exists public.rouge_events cascade;
drop table if exists public.rouge_settings cascade;
drop table if exists public.rouge_secret_drops cascade;
drop table if exists public.rouge_concierge_requests cascade;
drop table if exists public.rouge_table_reservations cascade;
drop table if exists public.rouge_orders cascade;
drop table if exists public.rouge_bar_tabs cascade;
drop table if exists public.rouge_products cascade;

drop table if exists public.cart_items cascade;
drop table if exists public.carts cascade;
drop table if exists public.notification_logs cascade;

-- Recreate products, orders, and order_items cleanly with zero legacy columns
drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.products cascade;

-- Clean unused legacy columns on existing profiles table (keeps existing rows safe)
alter table if exists public.profiles drop column if exists fb_user_id;
alter table if exists public.profiles drop column if exists fb_messenger_login_id;
alter table if exists public.profiles drop column if exists fb_psid;
alter table if exists public.profiles drop column if exists auth_provider;

-- ----------------------------------------------------------------------------
-- STEP 2: TABLE 1 — PROFILES (Google Users & Admin Role)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Ensure your admin account exists & has admin role
insert into public.profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1)),
  case when lower(u.email) = 'fredthomasmandaya123@gmail.com' then 'admin' else 'customer' end
from auth.users u
on conflict (id) do update
  set email = excluded.email,
      role = case
        when lower(excluded.email) = 'fredthomasmandaya123@gmail.com' then 'admin'
        else public.profiles.role
      end;

-- Auto-create profile on Google sign-up & auto-assign admin for fredthomasmandaya123@gmail.com
create or replace function public.handle_rouge_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assigned_role text;
begin
  assigned_role := case
    when lower(coalesce(new.email, '')) = 'fredthomasmandaya123@gmail.com' then 'admin'
    else 'customer'
  end;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'Guest'), '@', 1)),
    assigned_role
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
        role = case
          when lower(coalesce(excluded.email, '')) = 'fredthomasmandaya123@gmail.com' then 'admin'
          else public.profiles.role
        end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_rouge on auth.users;
create trigger on_auth_user_created_rouge
  after insert on auth.users
  for each row execute function public.handle_rouge_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Admins view all profiles" on public.profiles;
drop policy if exists "Users view own profile" on public.profiles;
drop policy if exists "Admins update all profiles" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users read own profile or admin reads all" on public.profiles;

create policy "Users read own profile or admin reads all"
  on public.profiles
  for select
  to authenticated
  using (
    (select auth.uid()) = id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

create policy "Users update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ----------------------------------------------------------------------------
-- STEP 3: TABLE 2 — PRODUCTS (Alcohol & Beer Menu Inventory)
-- ----------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Beer', 'Cocktail', 'Spirit')),
  price_php integer not null check (price_php >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text not null default '',
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_products_category_available
  on public.products (category, is_available);

alter table public.products enable row level security;

create policy "Anyone can view drinks catalog"
  on public.products
  for select
  to anon, authenticated
  using (true);

create policy "Admin inserts drinks"
  on public.products
  for insert
  to authenticated
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

create policy "Admin updates drinks"
  on public.products
  for update
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  )
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

create policy "Admin deletes drinks"
  on public.products
  for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

-- ----------------------------------------------------------------------------
-- STEP 4: TABLE 3 — ORDERS (Customer Checkout Transactions)
-- ----------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  customer_name text not null,
  delivery_address text not null,
  contact_note text not null default '',
  total_php integer not null check (total_php >= 0),
  status text not null default 'Pending' check (status in ('Pending', 'Preparing', 'Delivered')),
  created_at timestamptz not null default now()
);

create index idx_orders_user_created
  on public.orders (user_id, created_at desc);

create index idx_orders_status_created
  on public.orders (status, created_at desc);

alter table public.orders enable row level security;

create policy "Customers read own orders or admin reads all"
  on public.orders
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

create policy "Customers insert own orders"
  on public.orders
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Admin updates order status"
  on public.orders
  for update
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  )
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

-- ----------------------------------------------------------------------------
-- STEP 5: TABLE 4 — ORDER_ITEMS (Links Each Order <-> Drinks Bought)
-- ----------------------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price_php integer not null check (price_php >= 0)
);

create index idx_order_items_order_id on public.order_items (order_id);
create index idx_order_items_product_id on public.order_items (product_id);

alter table public.order_items enable row level security;

create policy "Customers read own order items or admin reads all"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.user_id = (select auth.uid())
          or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
          or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
        )
    )
  );

create policy "Customers insert items into own orders"
  on public.order_items
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.user_id = (select auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- STEP 6: SEED STARTER ROUGE ALCOHOL & BEER MENU (REAL-MONEY PHP)
-- ----------------------------------------------------------------------------
insert into public.products (name, category, price_php, stock, image_url, is_available) values
  ('Obsidian Draft Craft Beer',         'Beer',     385,   24, './Image_Websites_Assets/chilled-ice-bucket.jpg',   true),
  ('Cebu Amber Cold-Pour Lager',        'Beer',     415,   18, './Image_Websites_Assets/vinyl-gold-disc.jpg',      true),
  ('Crimson Coupe Cosmopolitan',        'Cocktail', 895,   14, './Image_Websites_Assets/cosmopolitan.jpg',         true),
  ('Ruby Grapefruit Velvet Spritz',     'Cocktail', 895,   12, './Image_Websites_Assets/grapefruit-coupe-art.jpg', true),
  ('House-Aged Bottled Cocktail 500ml', 'Cocktail', 3065,  10, './Image_Websites_Assets/vinyl-tray-cocktails.jpg', true),
  ('Smoked Boulevardier Flight',        'Cocktail', 1915,   4, './Image_Websites_Assets/crimson-table-toast.jpg',  true),
  ('Quadro Whisky — Mizunara Cask',     'Spirit',   7655,   4, './Image_Websites_Assets/quadro-whisky.jpg',        true),
  ('Pink Champagne Cuvée 750ml',        'Spirit',   11485,  3, './Image_Websites_Assets/pink-champagne.jpg',       true),
  ('Botanical Velvet Dry Gin 700ml',    'Spirit',   4980,   9, './Image_Websites_Assets/gin-bottle-thumb.jpg',     true);
