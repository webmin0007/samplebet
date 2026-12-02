-- ==============================================================================
-- LOTUS777 - Supabase PostgreSQL Database Schema & Atomic Wallet Ledger
-- Run this in: Supabase Dashboard -> SQL Editor -> New Query
-- ==============================================================================

-- Enable UUID extensions
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. PROFILES (Extends auth.users for Username / Phone / Profile details)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text,
  phone text unique,
  email text,
  address text,
  city text,
  pin_code text,
  campaign_code text,
  role text not null default 'user' check (role in ('user', 'agent', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended', 'blocked')),
  two_factor_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 2. WALLETS (Authoritative INR balance & exposure per user)
-- ------------------------------------------------------------------------------
create table if not exists public.wallets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade unique not null,
  balance numeric(14, 2) not null default 0.00 check (balance >= 0),
  bonus_balance numeric(14, 2) not null default 0.00 check (bonus_balance >= 0),
  exposure numeric(14, 2) not null default 0.00 check (exposure >= 0),
  currency text not null default 'INR',
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 3. WALLET_TRANSACTIONS (Immutable ledger for statements & aggregator idempotency)
-- ------------------------------------------------------------------------------
create table if not exists public.wallet_transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount numeric(14, 2) not null,
  type text not null check (type in ('deposit', 'withdrawal', 'bet_debit', 'bet_credit', 'rollback', 'bonus')),
  reference_id text unique, -- Ensures idempotency for aggregator webhooks & bet IDs
  sport text,
  description text,
  balance_before numeric(14, 2) not null,
  balance_after numeric(14, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_wallet_tx_user_created on public.wallet_transactions(user_id, created_at desc);

-- ------------------------------------------------------------------------------
-- 4. BETS (Exchange Match Odds, Bookmaker, Fancy & Sportsbook Bets)
-- ------------------------------------------------------------------------------
create table if not exists public.bets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  match_id text not null,
  match_title text not null,
  market_id text not null default 'match_odds',
  market_label text not null,
  selection_name text not null,
  bet_type text not null check (bet_type in ('back', 'lay')),
  odds numeric(8, 2) not null,
  stake numeric(12, 2) not null check (stake > 0),
  potential_profit numeric(12, 2) not null,
  liability numeric(12, 2) not null,
  status text not null default 'open' check (status in ('open', 'won', 'lost', 'void', 'cancelled')),
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

create index if not exists idx_bets_user_status on public.bets(user_id, status, created_at desc);

-- ------------------------------------------------------------------------------
-- 5. DEPOSIT REQUESTS & WITHDRAWAL ACCOUNTS / REQUESTS
-- ------------------------------------------------------------------------------
create table if not exists public.deposit_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount numeric(12, 2) not null check (amount > 0),
  method text not null check (method in ('UPI', 'BANK', 'CRYPTO', 'WHATSAPP DEPOSIT')),
  provider_option text not null default 'Option 1',
  utr_or_ref text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists public.withdrawal_accounts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  method text not null check (method in ('BANK', 'CRYPTO')),
  provider_option text not null default 'Option 1',
  display_name text,
  account_number text,
  holder_name text,
  bank_name text,
  branch_name text,
  ifsc_code text,
  crypto_currency text,
  wallet_address text,
  created_at timestamptz not null default now()
);

create table if not exists public.withdrawal_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  account_id uuid references public.withdrawal_accounts(id) on delete set null,
  amount numeric(12, 2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

-- ------------------------------------------------------------------------------
-- 6. STAKE SETTINGS & CASINO SESSIONS
-- ------------------------------------------------------------------------------
create table if not exists public.stake_settings (
  user_id uuid references public.profiles(id) on delete cascade primary key,
  presets jsonb not null default '[100, 500, 1000, 5000, 10000, 50000, 100000, 500000]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.casino_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  game_id text not null,
  game_name text not null,
  provider text not null,
  session_token text unique not null,
  status text not null default 'active' check (status in ('active', 'closed')),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.bets enable row level security;
alter table public.deposit_requests enable row level security;
alter table public.withdrawal_accounts enable row level security;
alter table public.withdrawal_requests enable row level security;
alter table public.stake_settings enable row level security;
alter table public.casino_sessions enable row level security;

-- Read-only own rows for authenticated users (mutations go through RPC / Server API)
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users view own wallet" on public.wallets for select using (auth.uid() = user_id);
create policy "Users view own transactions" on public.wallet_transactions for select using (auth.uid() = user_id);
create policy "Users view own bets" on public.bets for select using (auth.uid() = user_id);
create policy "Users view own deposits" on public.deposit_requests for select using (auth.uid() = user_id);
create policy "Users view own withdrawal accounts" on public.withdrawal_accounts for select using (auth.uid() = user_id);
create policy "Users view own withdrawal requests" on public.withdrawal_requests for select using (auth.uid() = user_id);
create policy "Users manage own stake settings" on public.stake_settings for all using (auth.uid() = user_id);
create policy "Users view own casino sessions" on public.casino_sessions for select using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 8. REALTIME PUBLICATION (Enable live balance sync for users)
-- ------------------------------------------------------------------------------
alter publication supabase_realtime add table public.wallets;
alter publication supabase_realtime add table public.bets;

-- ------------------------------------------------------------------------------
-- 9. TRIGGER: Auto-provision profile, wallet & stake settings on Auth Signup
-- ------------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
begin
  v_username := coalesce(
    new.raw_user_meta_data->>'username',
    split_part(new.email, '@', 1),
    'player_' || substr(new.id::text, 1, 6)
  );

  insert into public.profiles (id, username, full_name, phone, email, campaign_code)
  values (
    new.id,
    v_username,
    coalesce(new.raw_user_meta_data->>'full_name', v_username),
    nullif(new.raw_user_meta_data->>'phone', ''),
    new.email,
    nullif(new.raw_user_meta_data->>'campaign_code', '')
  )
  on conflict (id) do nothing;

  insert into public.wallets (user_id, balance, exposure)
  values (new.id, 0.00, 0.00)
  on conflict (user_id) do nothing;

  insert into public.stake_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 10. ATOMIC RPC FUNCTIONS (For Seamless Wallet Webhooks & Bet Placement)
-- ------------------------------------------------------------------------------

-- A. Atomic Debit (Casino bet / Exchange stake lock with row lock & idempotency)
create or replace function public.process_wallet_debit(
  p_user_id uuid,
  p_amount numeric,
  p_reference_id text,
  p_description text default 'Bet Debit',
  p_add_exposure boolean default false,
  p_sport text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_wallet public.wallets%rowtype;
  v_existing_tx public.wallet_transactions%rowtype;
  v_new_balance numeric(14, 2);
begin
  if p_amount <= 0 then
    return jsonb_build_object('success', false, 'code', 'INVALID_AMOUNT', 'message', 'Amount must be positive');
  end if;

  -- Idempotency check (prevents double-debit if aggregator retries webhook)
  if p_reference_id is not null then
    select * into v_existing_tx from public.wallet_transactions where reference_id = p_reference_id;
    if found then
      select * into v_wallet from public.wallets where user_id = p_user_id;
      return jsonb_build_object(
        'success', true,
        'idempotent', true,
        'balance', coalesce(v_wallet.balance, v_existing_tx.balance_after),
        'transaction_id', v_existing_tx.id
      );
    end if;
  end if;

  -- Lock wallet row
  select * into v_wallet from public.wallets where user_id = p_user_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'WALLET_NOT_FOUND', 'message', 'Wallet not found');
  end if;

  if v_wallet.balance < p_amount then
    return jsonb_build_object('success', false, 'code', 'INSUFFICIENT_FUNDS', 'message', 'Insufficient balance');
  end if;

  v_new_balance := v_wallet.balance - p_amount;

  update public.wallets
  set balance = v_new_balance,
      exposure = case when p_add_exposure then exposure + p_amount else exposure end,
      updated_at = now()
  where user_id = p_user_id;

  insert into public.wallet_transactions (
    user_id, amount, type, reference_id, sport, description, balance_before, balance_after
  ) values (
    p_user_id, -p_amount, 'bet_debit', p_reference_id, p_sport, p_description, v_wallet.balance, v_new_balance
  );

  return jsonb_build_object('success', true, 'balance', v_new_balance);
end;
$$;

-- B. Atomic Credit (Casino win / Deposit / Bet settlement payout)
create or replace function public.process_wallet_credit(
  p_user_id uuid,
  p_amount numeric,
  p_reference_id text,
  p_type text default 'bet_credit',
  p_description text default 'Bet Win Credit',
  p_release_exposure numeric default 0,
  p_sport text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_wallet public.wallets%rowtype;
  v_existing_tx public.wallet_transactions%rowtype;
  v_new_balance numeric(14, 2);
begin
  if p_amount < 0 then
    return jsonb_build_object('success', false, 'code', 'INVALID_AMOUNT', 'message', 'Credit amount cannot be negative');
  end if;

  if p_reference_id is not null then
    select * into v_existing_tx from public.wallet_transactions where reference_id = p_reference_id;
    if found then
      select * into v_wallet from public.wallets where user_id = p_user_id;
      return jsonb_build_object(
        'success', true,
        'idempotent', true,
        'balance', coalesce(v_wallet.balance, v_existing_tx.balance_after)
      );
    end if;
  end if;

  select * into v_wallet from public.wallets where user_id = p_user_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'WALLET_NOT_FOUND', 'message', 'Wallet not found');
  end if;

  v_new_balance := v_wallet.balance + p_amount;

  update public.wallets
  set balance = v_new_balance,
      exposure = greatest(0, exposure - coalesce(p_release_exposure, 0)),
      updated_at = now()
  where user_id = p_user_id;

  insert into public.wallet_transactions (
    user_id, amount, type, reference_id, sport, description, balance_before, balance_after
  ) values (
    p_user_id, p_amount, p_type, p_reference_id, p_sport, p_description, v_wallet.balance, v_new_balance
  );

  return jsonb_build_object('success', true, 'balance', v_new_balance);
end;
$$;

-- C. Atomic Rollback (Void / Cancelled casino round refund)
create or replace function public.process_wallet_rollback(
  p_user_id uuid,
  p_original_reference_id text,
  p_rollback_reference_id text
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_orig_tx public.wallet_transactions%rowtype;
  v_existing_rb public.wallet_transactions%rowtype;
  v_wallet public.wallets%rowtype;
  v_refund_amount numeric(14, 2);
  v_new_balance numeric(14, 2);
begin
  select * into v_existing_rb from public.wallet_transactions where reference_id = p_rollback_reference_id;
  if found then
    select * into v_wallet from public.wallets where user_id = p_user_id;
    return jsonb_build_object('success', true, 'idempotent', true, 'balance', v_wallet.balance);
  end if;

  select * into v_orig_tx from public.wallet_transactions
  where reference_id = p_original_reference_id and user_id = p_user_id and type = 'bet_debit';

  if not found then
    select * into v_wallet from public.wallets where user_id = p_user_id;
    return jsonb_build_object('success', false, 'code', 'TX_NOT_FOUND', 'balance', coalesce(v_wallet.balance, 0));
  end if;

  v_refund_amount := abs(v_orig_tx.amount);

  select * into v_wallet from public.wallets where user_id = p_user_id for update;
  v_new_balance := v_wallet.balance + v_refund_amount;

  update public.wallets
  set balance = v_new_balance,
      updated_at = now()
  where user_id = p_user_id;

  insert into public.wallet_transactions (
    user_id, amount, type, reference_id, description, balance_before, balance_after
  ) values (
    p_user_id, v_refund_amount, 'rollback', p_rollback_reference_id,
    'Rollback of ' || p_original_reference_id, v_wallet.balance, v_new_balance
  );

  return jsonb_build_object('success', true, 'balance', v_new_balance);
end;
$$;
