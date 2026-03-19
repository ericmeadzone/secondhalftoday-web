create table if not exists public.medications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  dosage text,
  frequency text,
  prescribing_doctor text,
  pharmacy text,
  refill_due_date date,
  notes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.medications enable row level security;

create policy "Users can manage own medications"
  on public.medications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
