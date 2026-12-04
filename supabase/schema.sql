-- Saffron & Flame — Complete Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this script in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  email text not null,
  phone text default '',
  default_address text default '',
  default_landmark text default '',
  avatar_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CATEGORIES TABLE
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text default '',
  image_url text default '',
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  short_description text not null,
  description text not null,
  category_id uuid references public.categories(id) on delete set null,
  category_name text not null,
  price numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2) check (original_price is null or original_price >= price),
  images text[] not null default '{}',
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_popular boolean not null default false,
  is_latest boolean not null default false,
  rating numeric(3, 2) not null default 4.5 check (rating >= 0 and rating <= 5),
  review_count int not null default 0 check (review_count >= 0),
  prep_time_mins int not null default 20 check (prep_time_mins > 0),
  is_veg boolean not null default false,
  spice_levels text[] not null default array['Mild', 'Medium', 'Hot'],
  sizes jsonb not null default '[]'::jsonb,
  addons jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. CART_ITEMS TABLE
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  item_key text not null,
  quantity int not null check (quantity >= 1 and quantity <= 20),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  customizations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, item_key)
);

-- 5. ORDERS TABLE
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  landmark text default '',
  delivery_instructions text default '',
  payment_method text not null check (payment_method in ('cod', 'online_pending')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'cod_due')),
  order_status text not null default 'confirmed' check (order_status in ('confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  delivery_fee numeric(10, 2) not null default 0 check (delivery_fee >= 0),
  tax_amount numeric(10, 2) not null default 0 check (tax_amount >= 0),
  discount_amount numeric(10, 2) not null default 0 check (discount_amount >= 0),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  coupon_code text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. ORDER_ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text default '',
  quantity int not null check (quantity >= 1 and quantity <= 20),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  customizations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 7. REVIEWS TABLE
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reviewer_name text not null,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique(product_id, user_id)
);

-- UPDATED_AT TRIGGER FUNCTION
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists trg_cart_items_updated_at on public.cart_items;
create trigger trg_cart_items_updated_at before update on public.cart_items
for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

-- AUTO-CREATE PROFILE ON NEW USER SIGNUP
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- SERVER-SIDE VALIDATED ORDER CREATION FUNCTION (prevents client price tampering)
create or replace function public.place_validated_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_landmark text,
  p_delivery_instructions text,
  p_payment_method text,
  p_coupon_code text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10, 2) := 0;
  v_delivery_fee numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_tax numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_product record;
  v_qty int;
  v_size_delta numeric(10, 2);
  v_addon_delta numeric(10, 2);
  v_unit_price numeric(10, 2);
  v_line_total numeric(10, 2);
begin
  if v_user_id is null then
    raise exception 'Authentication required to place an order';
  end if;

  if p_payment_method not in ('cod') then
    raise exception 'Online payment requires a verified payment gateway callback. Please select Cash on Delivery.';
  end if;

  if length(trim(coalesce(p_customer_name, ''))) < 2 then
    raise exception 'Customer name is required';
  end if;

  if p_customer_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Valid 10-digit Indian mobile number is required';
  end if;

  if length(trim(coalesce(p_delivery_address, ''))) < 10 then
    raise exception 'Complete delivery address is required';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Cannot place an order with an empty cart';
  end if;

  -- Validate every item price directly from the products table
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from public.products
    where id = (v_item ->> 'product_id')::uuid and is_available = true;

    if not found then
      raise exception 'Product not found or currently unavailable';
    end if;

    v_qty := (v_item ->> 'quantity')::int;
    if v_qty < 1 or v_qty > 20 then
      raise exception 'Invalid quantity for %', v_product.name;
    end if;

    -- Compute size delta from product.sizes JSONB
    select coalesce((s ->> 'extraPrice')::numeric, 0) into v_size_delta
    from jsonb_array_elements(v_product.sizes) as s
    where s ->> 'label' = (v_item -> 'customizations' ->> 'size')
    limit 1;
    v_size_delta := coalesce(v_size_delta, 0);

    -- Compute addon delta from product.addons JSONB
    select coalesce(sum((a ->> 'price')::numeric), 0) into v_addon_delta
    from jsonb_array_elements(v_product.addons) as a
    where (v_item -> 'customizations' -> 'addons') ? (a ->> 'name');
    v_addon_delta := coalesce(v_addon_delta, 0);

    v_unit_price := v_product.price + v_size_delta + v_addon_delta;
    v_line_total := v_unit_price * v_qty;
    v_subtotal := v_subtotal + v_line_total;
  end loop;

  v_delivery_fee := case when v_subtotal >= 499 then 0 else 40 end;

  if upper(trim(coalesce(p_coupon_code, ''))) = 'FRESH20' and v_subtotal >= 299 then
    v_discount := least(round(v_subtotal * 0.20, 2), 150);
  elsif upper(trim(coalesce(p_coupon_code, ''))) = 'WELCOME10' then
    v_discount := least(round(v_subtotal * 0.10, 2), 100);
  else
    v_discount := 0;
  end if;

  v_tax := round((v_subtotal - v_discount) * 0.05, 2);
  v_total := greatest(0, round(v_subtotal - v_discount + v_delivery_fee + v_tax, 2));
  v_order_number := 'SF-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, customer_name, customer_phone, delivery_address,
    landmark, delivery_instructions, payment_method, payment_status, order_status,
    subtotal, delivery_fee, tax_amount, discount_amount, total_amount, coupon_code
  ) values (
    v_order_number, v_user_id, trim(p_customer_name), trim(p_customer_phone), trim(p_delivery_address),
    coalesce(trim(p_landmark), ''), coalesce(trim(p_delivery_instructions), ''),
    p_payment_method, 'cod_due', 'confirmed',
    v_subtotal, v_delivery_fee, v_tax, v_discount, v_total, upper(trim(coalesce(p_coupon_code, '')))
  )
  returning id into v_order_id;

  -- Insert order items
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid;
    v_qty := (v_item ->> 'quantity')::int;

    select coalesce((s ->> 'extraPrice')::numeric, 0) into v_size_delta
    from jsonb_array_elements(v_product.sizes) as s
    where s ->> 'label' = (v_item -> 'customizations' ->> 'size')
    limit 1;
    v_size_delta := coalesce(v_size_delta, 0);

    select coalesce(sum((a ->> 'price')::numeric), 0) into v_addon_delta
    from jsonb_array_elements(v_product.addons) as a
    where (v_item -> 'customizations' -> 'addons') ? (a ->> 'name');
    v_addon_delta := coalesce(v_addon_delta, 0);

    v_unit_price := v_product.price + v_size_delta + v_addon_delta;
    v_line_total := v_unit_price * v_qty;

    insert into public.order_items (
      order_id, product_id, product_name, product_image, quantity, unit_price, line_total, customizations
    ) values (
      v_order_id, v_product.id, v_product.name, coalesce(v_product.images[1], ''),
      v_qty, v_unit_price, v_line_total, coalesce(v_item -> 'customizations', '{}'::jsonb)
    );
  end loop;

  -- Clear user's cloud cart
  delete from public.cart_items where user_id = v_user_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'discount_amount', v_discount,
    'tax_amount', v_tax,
    'total_amount', v_total,
    'order_status', 'confirmed',
    'payment_status', 'cod_due'
  );
end;
$$;

-- =========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- PROFILES: Only the owning user can view/insert/update their own profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- CATEGORIES & PRODUCTS: Publicly readable (active catalog), no direct client writes
drop policy if exists "Categories are publicly readable" on public.categories;
create policy "Categories are publicly readable" on public.categories
  for select using (true);

drop policy if exists "Available products are publicly readable" on public.products;
create policy "Available products are publicly readable" on public.products
  for select using (is_available = true);

-- CART ITEMS: Strictly scoped to authenticated owner
drop policy if exists "Users manage own cart items" on public.cart_items;
create policy "Users manage own cart items" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ORDERS: Users can only read their own orders (inserts go through validated RPC place_validated_order)
drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own orders" on public.orders;
create policy "Users can insert own orders" on public.orders
  for insert with check (auth.uid() = user_id);

-- ORDER ITEMS: Users can only read items belonging to their own orders
drop policy if exists "Users can view own order items" on public.order_items;
create policy "Users can view own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own order items" on public.order_items;
create policy "Users can insert own order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- REVIEWS: Publicly readable, authenticated users can insert/update/delete only their own reviews
drop policy if exists "Reviews are publicly readable" on public.reviews;
create policy "Reviews are publicly readable" on public.reviews
  for select using (true);

drop policy if exists "Authenticated users can create own reviews" on public.reviews;
create policy "Authenticated users can create own reviews" on public.reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own reviews" on public.reviews;
create policy "Users can update own reviews" on public.reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete own reviews" on public.reviews;
create policy "Users can delete own reviews" on public.reviews
  for delete using (auth.uid() = user_id);

