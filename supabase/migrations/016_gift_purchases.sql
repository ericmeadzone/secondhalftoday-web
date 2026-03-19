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
