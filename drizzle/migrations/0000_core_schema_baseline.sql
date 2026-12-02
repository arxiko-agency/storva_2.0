-- Core schema baseline: make the Drizzle migration chain independent of database/schema.legacy.sql.
-- Idempotent for installations where the legacy schema was already applied.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  store_name text not null default 'My Store',
  created_at timestamptz not null default now(),
  store_slug text,
  order_alerts boolean not null default true
);

create table if not exists public.plans (
  id text primary key,
  name text not null,
  price_monthly integer not null default 0,
  price_yearly integer not null default 0,
  product_limit integer,
  order_limit integer,
  storage_mb integer not null,
  ai_limit integer not null,
  trial_days integer not null default 0,
  features jsonb not null default '[]'::jsonb,
  sort integer not null default 0,
  razorpay_plan_monthly text,
  razorpay_plan_yearly text
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  title text not null,
  description text not null default '',
  price numeric(12,2) not null default 0,
  stock integer not null default 0,
  category text,
  seo_title text,
  seo_description text,
  seo_keywords text[],
  image_path text,
  image_size bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null,
  email text,
  phone text,
  address jsonb,
  tags text[] not null default '{}',
  notes text not null default '',
  order_count integer not null default 0,
  total_spent numeric(12,2) not null default 0,
  first_order_at timestamptz,
  last_order_at timestamptz,
  erased_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_notes_len check (char_length(notes) <= 2000),
  constraint customers_tags_len check (cardinality(tags) <= 20)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  customer_name text not null,
  customer_email text,
  product_id uuid references public.products(id) on delete set null,
  quantity integer not null default 1,
  total numeric(12,2) not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  order_number integer,
  customer_id uuid references public.customers(id) on delete set null,
  customer_phone text,
  shipping_address jsonb,
  notes text not null default '',
  subtotal numeric(12,2) not null default 0,
  payment_method text not null default 'cod',
  payment_status text not null default 'pending',
  source text not null default 'storefront',
  checkout_key uuid,
  alert_sent_at timestamptz,
  alert_error text,
  cancelled_at timestamptz,
  stock_restored boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint orders_status_check check (status in ('pending','confirmed','packed','shipped','delivered','cancelled')),
  constraint orders_payment_method_check check (payment_method = 'cod'),
  constraint orders_payment_status_check check (payment_status in ('pending','paid','refunded'))
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  owner_id uuid not null,
  product_id uuid references public.products(id) on delete set null,
  title text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null check (quantity between 1 and 99),
  line_total numeric(12,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  plan_id text not null default 'free' references public.plans(id),
  billing_interval text not null default 'monthly',
  status text not null default 'free',
  trial_used boolean not null default false,
  trial_ends_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  pending_plan_id text references public.plans(id),
  pending_interval text,
  razorpay_subscription_id text unique,
  razorpay_short_url text,
  last_payment_error text,
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_store_slug_key on public.profiles(store_slug);
create unique index if not exists customers_owner_phone_key on public.customers(owner_id, phone);
create unique index if not exists orders_owner_number_key on public.orders(owner_id, order_number);
create unique index if not exists orders_owner_checkout_key on public.orders(owner_id, checkout_key);
create index if not exists orders_owner_created_idx on public.orders(owner_id, created_at desc);
create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists customers_owner_last_idx on public.customers(owner_id, last_order_at desc);

alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.subscriptions enable row level security;

grant select, insert, update, delete on public.profiles, public.products to authenticated;
grant select on public.plans, public.orders, public.order_items, public.subscriptions to authenticated;
grant all on public.profiles, public.plans, public.products, public.customers, public.orders, public.order_items, public.subscriptions to service_role;

create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "plans readable" on public.plans for select to anon, authenticated using (true);
create policy "own products" on public.products for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "own customers read" on public.customers for select to authenticated using (auth.uid() = owner_id);
create policy "own customers update" on public.customers for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "own orders read" on public.orders for select to authenticated using (auth.uid() = owner_id);
create policy "own order items read" on public.order_items for select to authenticated using (auth.uid() = owner_id);
create policy "own sub read" on public.subscriptions for select to authenticated using (auth.uid() = owner_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  insert into public.subscriptions (owner_id, plan_id, billing_interval, status)
  values (new.id, 'free', 'monthly', 'free') on conflict (owner_id) do nothing;
  return new;
end;
$$;
