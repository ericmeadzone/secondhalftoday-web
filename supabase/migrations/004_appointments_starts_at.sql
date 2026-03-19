-- Migrate appointments from date+time to starts_at (timestamptz)
alter table public.appointments add column if not exists starts_at timestamptz;

-- Migrate existing data: combine date + time into starts_at
update public.appointments
set starts_at = (date + coalesce(time::time, '00:00'::time))::timestamptz
where starts_at is null and date is not null;

-- For any remaining (e.g. time was invalid), use date only
update public.appointments
set starts_at = date::timestamptz
where starts_at is null and date is not null;

-- Drop old columns
alter table public.appointments drop column if exists date;
alter table public.appointments drop column if exists time;

-- Make starts_at required for new rows (existing rows may have null - set to now if so)
update public.appointments set starts_at = created_at where starts_at is null;
alter table public.appointments alter column starts_at set not null;
