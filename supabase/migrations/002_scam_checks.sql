-- Scam scan history
create table if not exists public.scam_checks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  text_preview text not null,
  flagged boolean not null,
  matches jsonb not null default '[]',
  created_at timestamptz default now()
);

alter table public.scam_checks enable row level security;

create policy "Users can manage own scam checks"
  on public.scam_checks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
