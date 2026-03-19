-- Family members: people the user can email their activities to
create table if not exists public.family_members (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  email text not null,
  name text,
  created_at timestamptz default now()
);

alter table public.family_members enable row level security;

create policy "Users can manage own family members"
  on public.family_members for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
