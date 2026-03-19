alter table public.profiles
  add column if not exists onboarding_complete boolean default false,
  add column if not exists onboarding_step integer default 1,
  add column if not exists city_town text;
