alter table public.family_members
  add column if not exists relationship text,
  add column if not exists phone text,
  add column if not exists roles text[] default '{}'::text[],
  add column if not exists notes text;

alter table public.profiles
  add column if not exists date_of_birth date,
  add column if not exists blood_type text,
  add column if not exists known_allergies text,
  add column if not exists weekly_summary_enabled boolean default false;
