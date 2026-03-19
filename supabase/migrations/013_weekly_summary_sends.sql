create table if not exists public.weekly_summary_sends (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  sent_for_date date not null,
  created_at timestamptz default now() not null,
  unique (user_id, sent_for_date)
);

alter table public.weekly_summary_sends enable row level security;

create policy "Users can view own weekly summary sends"
  on public.weekly_summary_sends for select
  using (auth.uid() = user_id);
