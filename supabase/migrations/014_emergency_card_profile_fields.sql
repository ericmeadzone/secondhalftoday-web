alter table public.profiles
  add column if not exists home_address text,
  add column if not exists medical_conditions text,
  add column if not exists primary_doctor text,
  add column if not exists health_insurance text,
  add column if not exists emergency_additional_notes text,
  add column if not exists emergency_contact_priority text[] default '{}'::text[];
