-- Add onboarding and storefront profile fields without introducing a separate stores table.
-- Safe to apply where store_name and store_slug already exist.

alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists onboarding_step integer not null default 1,
  add column if not exists onboarding_draft jsonb,
  add column if not exists calling_code text,
  add column if not exists phone text,
  add column if not exists street_address text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists pin_code text,
  add column if not exists country_name text,
  add column if not exists country_code text,
  add column if not exists currency text,
  add column if not exists timezone text,
  add column if not exists category text,
  add column if not exists recommended_theme text,
  add column if not exists referral_source text,
  add column if not exists store_description text,
  add column if not exists tax_inclusive boolean not null default true,
  add column if not exists default_tax_rate numeric(5,2) not null default 18,
  add column if not exists tax_registration_id text;

alter table public.profiles
  drop constraint if exists profiles_onboarding_step_check,
  add constraint profiles_onboarding_step_check
    check (onboarding_step between 1 and 5),
  drop constraint if exists profiles_default_tax_rate_check,
  add constraint profiles_default_tax_rate_check
    check (default_tax_rate between 0 and 100);

-- Existing merchants with an assigned shop slug already have a configured store.
update public.profiles
set onboarding_completed = true,
    onboarding_step = 5
where store_slug is not null
  and btrim(store_slug) <> ''
  and onboarding_completed = false;

alter table public.profiles enable row level security;

drop policy if exists "profiles_onboarding_owner_select" on public.profiles;
create policy "profiles_onboarding_owner_select"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_onboarding_owner_update" on public.profiles;
create policy "profiles_onboarding_owner_update"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
