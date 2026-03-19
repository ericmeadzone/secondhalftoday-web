create table if not exists public.document_records (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  category text not null check (
    category in (
      'legal_estate',
      'property',
      'insurance',
      'financial',
      'medical',
      'vehicle',
      'access_accounts',
      'other'
    )
  ),
  storage_location text not null,
  who_has_copy text,
  notes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.document_records enable row level security;

create policy "Users can manage own document records"
  on public.document_records for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
