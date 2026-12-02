-- ==============================================================================
-- LOTUS777 / Reddy66 - Phase 2 Migration
-- Adds: responsible gambling limits, signup welcome bonus, self-exclusion gate.
-- Run AFTER 002_admin_and_settlement.sql.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Responsible gambling limits per user (optional caps)
-- ------------------------------------------------------------------------------
create table if not exists public.responsible_gambling_limits (
  user_id uuid references public.profiles(id) on delete cascade primary key,
  deposit_limit_daily numeric(12, 2),
  deposit_limit_weekly numeric(12, 2),
  deposit_limit_monthly numeric(12, 2),
  stake_limit_per_bet numeric(12, 2),
  session_timeout_minutes integer,
  self_exclusion_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.responsible_gambling_limits enable row level security;

drop policy if exists "Users manage own RG limits" on public.responsible_gambling_limits;
create policy "Users manage own RG limits" on public.responsible_gambling_limits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Admins read all RG limits" on public.responsible_gambling_limits;
create policy "Admins read all RG limits" on public.responsible_gambling_limits
  for select using (public.is_admin(auth.uid()));

-- ------------------------------------------------------------------------------
-- 2. set_responsible_gambling_limits RPC (upsert via SECURITY DEFINER)
-- ------------------------------------------------------------------------------
create or replace function public.set_responsible_gambling_limits(
  p_deposit_limit_daily numeric,
  p_deposit_limit_weekly numeric,
  p_deposit_limit_monthly numeric,
  p_stake_limit_per_bet numeric,
  p_session_timeout_minutes integer,
  p_self_exclusion_until timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then
    return jsonb_build_object('success', false, 'code', 'NO_SESSION', 'message', 'Not authenticated');
  end if;

  insert into public.responsible_gambling_limits (
    user_id, deposit_limit_daily, deposit_limit_weekly, deposit_limit_monthly,
    stake_limit_per_bet, session_timeout_minutes, self_exclusion_until, updated_at
  ) values (
    v_uid, p_deposit_limit_daily, p_deposit_limit_weekly, p_deposit_limit_monthly,
    p_stake_limit_per_bet, p_session_timeout_minutes, p_self_exclusion_until, now()
  )
  on conflict (user_id) do update set
    deposit_limit_daily = excluded.deposit_limit_daily,
    deposit_limit_weekly = excluded.deposit_limit_weekly,
    deposit_limit_monthly = excluded.deposit_limit_monthly,
    stake_limit_per_bet = excluded.stake_limit_per_bet,
    session_timeout_minutes = excluded.session_timeout_minutes,
    self_exclusion_until = excluded.self_exclusion_until,
    updated_at = now();

  return jsonb_build_object('success', true);
end;
$$;

-- ------------------------------------------------------------------------------
-- 3. Welcome bonus on signup: extend handle_new_user trigger
--    (replaces the function in 001; preserves existing behavior and adds ₹500 bonus)
-- ------------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_bonus numeric(14, 2) := 500.00;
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

  insert into public.wallets (user_id, balance, bonus_balance, exposure)
  values (new.id, 0.00, v_bonus, 0.00)
  on conflict (user_id) do nothing;

  insert into public.stake_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  -- Ledger entry for the welcome bonus
  insert into public.wallet_transactions (
    user_id, amount, type, reference_id, description, balance_before, balance_after
  )
  values (
    new.id, v_bonus, 'bonus', 'welcome_' || new.id::text,
    'Welcome bonus', 0, 0
  )
  on conflict (reference_id) do nothing;

  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- 4. Self-exclusion gate at bet placement time
--    Hook into process_wallet_debit: if self_exclusion_until > now(), reject.
-- ------------------------------------------------------------------------------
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
  v_excluded_until timestamptz;
  v_stake_limit numeric(14, 2);
begin
  if p_amount <= 0 then
    return jsonb_build_object('success', false, 'code', 'INVALID_AMOUNT', 'message', 'Amount must be positive');
  end if;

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

  -- Respect self-exclusion & stake limits for bet debits (sport='exchange')
  if p_sport = 'exchange' then
    select self_exclusion_until, stake_limit_per_bet
      into v_excluded_until, v_stake_limit
      from public.responsible_gambling_limits
      where user_id = p_user_id;

    if v_excluded_until is not null and v_excluded_until > now() then
      return jsonb_build_object(
        'success', false,
        'code', 'SELF_EXCLUDED',
        'message', 'Account is self-excluded until ' || v_excluded_until::text
      );
    end if;

    if v_stake_limit is not null and p_amount > v_stake_limit then
      return jsonb_build_object(
        'success', false,
        'code', 'STAKE_LIMIT_EXCEEDED',
        'message', 'Stake exceeds your per-bet limit of ' || v_stake_limit::text
      );
    end if;
  end if;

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
