create table if not exists public.waitlist_signups (
  id uuid default uuid_generate_v4() primary key,
  email text not null unique,
  created_at timestamptz default now()
);

alter table public.waitlist_signups enable row level security;

-- Allow anyone to join the waitlist (no auth required)
create policy "Anyone can join waitlist"
  on public.waitlist_signups for insert
  with check (true);
