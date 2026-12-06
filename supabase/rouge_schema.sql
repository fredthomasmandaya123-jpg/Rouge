-- ============================================================================
-- ROUGE — IN-CLUB TABLE ORDERING 4-TABLE SUPABASE SCHEMA (CASH AT TABLE ONLY)
-- Guests inside the club order beers from their table; staff serve & collect PHP cash.
--
-- [ profiles ] (1) ──< (many) [ orders ] (1) ──< (many) [ order_items ] (many) >── (1) [ products ]
-- ============================================================================

-- Optional clean reset (safe to run in Supabase SQL Editor)
drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.products cascade;

-- 1. PROFILES (Google Users & Admin Role)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  full_name text not null default '',
  avatar_url text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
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

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'Guest'), '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url',
    assigned_role
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
        role = case
          when lower(coalesce(excluded.email, '')) = 'fredthomasmandaya123@gmail.com' then 'admin'
          else public.profiles.role
        end,
        updated_at = now();

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Non-recursive role protection trigger (checks signed JWT, never queries profiles)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if (select auth.uid()) is not null
       and not (
         ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
         or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
       ) then
      raise exception 'Permission denied: only administrators can modify user roles.';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.protect_profile_role() from public, anon, authenticated;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

alter table public.profiles enable row level security;

drop policy if exists "Users insert own profile" on public.profiles;
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;

create policy "Users insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (
    (select auth.uid()) = id
    and (
      role = 'customer'
      or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
    )
  );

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
  using (
    (select auth.uid()) = id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  )
  with check (
    (select auth.uid()) = id
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

-- 2. PRODUCTS (Ice-Cold Beer Menu — Whole-Peso PHP)
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Beer',
  specs text not null default '5.0% ABV • 500ML DRAFT',
  price_php integer not null check (price_php >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text not null default '',
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_products_available on public.products (is_available);

alter table public.products enable row level security;

create policy "Anyone can view available beers"
  on public.products
  for select
  to anon, authenticated
  using (
    is_available = true
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

create policy "Admin inserts beers"
  on public.products
  for insert
  to authenticated
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

create policy "Admin updates beers"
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

create policy "Admin deletes beers"
  on public.products
  for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

-- 3. ORDERS (In-Club Table Orders — Cash at Table Only)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid references public.profiles (id) on delete set null,
  customer_name text not null,
  table_number text not null,
  payment_method text not null default 'Cash at Table',
  total_php integer not null check (total_php >= 0),
  status text not null default 'Pending' check (status in ('Pending', 'Preparing', 'Served & Paid')),
  created_at timestamptz not null default now()
);

create index idx_orders_user_created on public.orders (user_id, created_at desc);
create index idx_orders_status_created on public.orders (status, created_at desc);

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

create policy "Admin deletes orders"
  on public.orders
  for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

-- 4. ORDER_ITEMS (Links Each Table Order <-> Exact Beers Ordered)
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price_php integer not null check (price_php >= 0)
);

create index idx_order_items_order_id on public.order_items (order_id);
create index idx_order_items_product_id on public.order_items (product_id);

-- Atomic stock deduction trigger when a customer inserts order_items
create or replace function public.deduct_beer_stock_on_order_item()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stock integer;
  v_avail boolean;
begin
  select stock, is_available
    into v_stock, v_avail
  from public.products
  where id = new.product_id
  for update;

  if not found then
    raise exception 'Beer product not found.';
  end if;

  if not v_avail or v_stock < new.quantity then
    raise exception 'Insufficient stock for this beer (% left).', coalesce(v_stock, 0);
  end if;

  update public.products
  set stock = v_stock - new.quantity,
      is_available = (v_stock - new.quantity > 0)
  where id = new.product_id;

  return new;
end;
$$;

revoke execute on function public.deduct_beer_stock_on_order_item() from public, anon, authenticated;

drop trigger if exists trg_deduct_beer_stock on public.order_items;
create trigger trg_deduct_beer_stock
  after insert on public.order_items
  for each row execute function public.deduct_beer_stock_on_order_item();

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

create policy "Admin deletes order items"
  on public.order_items
  for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'fredthomasmandaya123@gmail.com'
  );

-- Enable Realtime on operational tables
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_items;
alter publication supabase_realtime add table public.products;

-- Seed Starter Ice-Cold Club Beer Menu (Whole-Peso PHP)
insert into public.products (name, category, specs, price_php, stock, image_url, is_available) values
  ('Rouge Gold Lager',             'Beer', '4.8% ABV • 330ML BOTTLE',   385,  24, './Image_Websites_Assets/vinyl-gold-disc.jpg',      true),
  ('Obsidian Draft Craft Beer',    'Beer', '5.2% ABV • 500ML DRAFT',    415,  20, './Image_Websites_Assets/chilled-ice-bucket.jpg',   true),
  ('Midnight Hazy Citrus IPA',     'Beer', '6.4% ABV • 500ML PINT',     450,  16, './Image_Websites_Assets/quadro-whisky.jpg',        true),
  ('Crimson Velvet Red Ale',       'Beer', '5.6% ABV • 500ML DRAFT',    480,  14, './Image_Websites_Assets/cosmopolitan.jpg',         true),
  ('Obsidian Nitro Stout',         'Beer', '6.8% ABV • 440ML NITRO',    525,   4, './Image_Websites_Assets/crimson-table-toast.jpg',  true),
  ('Chilled 6-Bottle Ice Bucket',  'Beer', '5.0% ABV • 6×330ML ICE',   1980,   3, './Image_Websites_Assets/vinyl-tray-cocktails.jpg', true);
