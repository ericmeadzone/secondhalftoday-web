-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Home projects (bills, maintenance, documents)
create table if not exists public.home_projects (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  category text not null check (category in ('bill', 'maintenance', 'document', 'other')),
  due_date date,
  notes text,
  completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Appointments
create table if not exists public.appointments (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  starts_at timestamptz not null,
  location text,
  notes text,
  repeat_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.home_projects enable row level security;
alter table public.appointments enable row level security;

-- Profiles: users can read/update own
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Home projects: users can CRUD own
create policy "Users can manage own home projects"
  on public.home_projects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Appointments: users can CRUD own
create policy "Users can manage own appointments"
  on public.appointments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Medications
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

-- Document records (location tracking only)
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

-- Scam scan history
create table if not exists public.scam_checks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  text_preview text not null,
  sender text,
  subject text,
  flagged boolean not null,
  matches jsonb not null default '[]',
  risk_score smallint,
  created_at timestamptz default now()
);

alter table public.scam_checks enable row level security;

create policy "Users can manage own scam checks"
  on public.scam_checks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

alter table public.family_members
  add column if not exists relationship text,
  add column if not exists phone text,
  add column if not exists roles text[] default '{}'::text[],
  add column if not exists notes text;

alter table public.profiles
  add column if not exists date_of_birth date,
  add column if not exists blood_type text,
  add column if not exists known_allergies text,
  add column if not exists weekly_summary_enabled boolean default false,
  add column if not exists onboarding_complete boolean default false,
  add column if not exists onboarding_step integer default 1,
  add column if not exists city_town text;

alter table public.profiles
  add column if not exists home_address text,
  add column if not exists medical_conditions text,
  add column if not exists primary_doctor text,
  add column if not exists health_insurance text,
  add column if not exists emergency_additional_notes text,
  add column if not exists emergency_contact_priority text[] default '{}'::text[];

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

create table if not exists public.gift_purchases (
  id uuid default uuid_generate_v4() primary key,
  buyer_user_id uuid references auth.users on delete set null,
  buyer_name text not null,
  buyer_email text not null,
  recipient_name text not null,
  recipient_email text,
  plan text not null check (plan in ('personal', 'family')),
  occasion text,
  message text,
  delivery_type text not null check (delivery_type in ('now', 'date', 'code')),
  delivery_date date,
  gift_code text not null unique,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'purchased', 'sent', 'claimed', 'cancelled', 'refunded', 'expired')),
  stripe_session_id text,
  purchased_at timestamptz,
  sent_at timestamptz,
  claimed_at timestamptz,
  claimed_by_user_id uuid references auth.users on delete set null,
  expires_at timestamptz not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.gift_purchases enable row level security;

create policy "Buyers can view own gifts"
  on public.gift_purchases for select
  using (auth.uid() = buyer_user_id);

create policy "Buyers can update own gifts"
  on public.gift_purchases for update
  using (auth.uid() = buyer_user_id)
  with check (auth.uid() = buyer_user_id);

-- Waitlist (public, no auth required)
create table if not exists public.waitlist_signups (
  id uuid default uuid_generate_v4() primary key,
  email text not null unique,
  created_at timestamptz default now()
);

alter table public.waitlist_signups enable row level security;

create policy "Anyone can join waitlist"
  on public.waitlist_signups for insert
  with check (true);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name')
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
