-- Ensure appointments has starts_at (for DBs that never ran 004 or use old schema)
-- Run this in Supabase SQL Editor if you get "Could not find the 'starts_at' column" error.

alter table public.appointments add column if not exists starts_at timestamptz;

-- Migrate from old date/time columns if they exist
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'appointments' and column_name = 'date') then
    update public.appointments set starts_at = (date + coalesce(time::time, '00:00'::time))::timestamptz where starts_at is null and date is not null;
    update public.appointments set starts_at = date::timestamptz where starts_at is null and date is not null;
    alter table public.appointments drop column if exists date;
    alter table public.appointments drop column if exists time;
  end if;
end $$;

update public.appointments set starts_at = created_at where starts_at is null;
alter table public.appointments alter column starts_at set not null;
