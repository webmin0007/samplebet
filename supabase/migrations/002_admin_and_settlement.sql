-- ==============================================================================
-- LOTUS777 / Reddy66 - Phase 1 Admin & Settlement Migration
-- Adds: bet settlement, deposit/withdrawal approval, admin balance adjustment,
--       user status control, audit log, and admin RLS bypass policies.
-- Run AFTER 001_initial_schema.sql.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Admin audit log
-- ------------------------------------------------------------------------------
create table if not exists public.admin_audit_log (
  id uuid default gen_random_uuid() primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_actor on public.admin_audit_log(actor_id, created_at desc);
create index if not exists idx_admin_audit_action on public.admin_audit_log(action, created_at desc);

alter table public.admin_audit_log enable row level security;

-- ------------------------------------------------------------------------------
-- 2. Helper: is_admin(uid) — checks the profiles.role column
-- ------------------------------------------------------------------------------
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = uid and role = 'admin'
  );
$$;

create or replace function public.is_agent_or_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = uid and role in ('agent', 'admin')
  );
$$;

-- ------------------------------------------------------------------------------
-- 3. Admin RLS bypass policies (read-access across all tables)
-- ------------------------------------------------------------------------------
drop policy if exists "Admins read all profiles" on public.profiles;
create policy "Admins read all profiles" on public.profiles for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all wallets" on public.wallets;
create policy "Admins read all wallets" on public.wallets for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all transactions" on public.wallet_transactions;
create policy "Admins read all transactions" on public.wallet_transactions for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all bets" on public.bets;
create policy "Admins read all bets" on public.bets for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all deposits" on public.deposit_requests;
create policy "Admins read all deposits" on public.deposit_requests for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all withdrawal accounts" on public.withdrawal_accounts;
create policy "Admins read all withdrawal accounts" on public.withdrawal_accounts for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all withdrawal requests" on public.withdrawal_requests;
create policy "Admins read all withdrawal requests" on public.withdrawal_requests for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read all casino sessions" on public.casino_sessions;
create policy "Admins read all casino sessions" on public.casino_sessions for select using (public.is_admin(auth.uid()));

drop policy if exists "Admins read audit log" on public.admin_audit_log;
create policy "Admins read audit log" on public.admin_audit_log for select using (public.is_admin(auth.uid()));

-- ------------------------------------------------------------------------------
-- 4. settle_bet(bet_id, outcome, admin_id)
--    Resolves a bet to won / lost / void and updates the wallet atomically.
--    credit_amount formula:
--      WON  -> potential_profit + liability  (release original stake lock + add profit)
--      LOST -> 0                             (balance already reduced by liability)
--      VOID -> liability                     (full refund of the debited amount)
--    In every outcome, exposure is released by the original liability.
-- ------------------------------------------------------------------------------
create or replace function public.settle_bet(
  p_bet_id uuid,
  p_outcome text,
  p_admin_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bet public.bets%rowtype;
  v_credit numeric(14, 2);
  v_type text;
  v_ref text;
  v_desc text;
  v_result jsonb;
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  if p_outcome not in ('won', 'lost', 'void') then
    return jsonb_build_object('success', false, 'code', 'INVALID_OUTCOME', 'message', 'outcome must be won, lost, or void');
  end if;

  select * into v_bet from public.bets where id = p_bet_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'BET_NOT_FOUND', 'message', 'Bet not found');
  end if;

  if v_bet.status <> 'open' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_SETTLED', 'message', 'Bet is already ' || v_bet.status);
  end if;

  if p_outcome = 'won' then
    v_credit := v_bet.potential_profit + v_bet.liability;
    v_type := 'bet_credit';
    v_ref := 'settle_win_' || v_bet.id::text;
    v_desc := 'Bet won: ' || v_bet.match_title || ' / ' || v_bet.market_label;
  elsif p_outcome = 'void' then
    v_credit := v_bet.liability;
    v_type := 'rollback';
    v_ref := 'settle_void_' || v_bet.id::text;
    v_desc := 'Bet void (refund): ' || v_bet.match_title || ' / ' || v_bet.market_label;
  else
    v_credit := 0;
    v_type := 'bet_credit';
    v_ref := 'settle_loss_' || v_bet.id::text;
    v_desc := 'Bet lost (exposure release): ' || v_bet.match_title || ' / ' || v_bet.market_label;
  end if;

  v_result := public.process_wallet_credit(
    v_bet.user_id,
    v_credit,
    v_ref,
    v_type,
    v_desc,
    v_bet.liability,
    'exchange'
  );

  if not (v_result->>'success')::boolean then
    return v_result;
  end if;

  update public.bets
  set status = p_outcome,
      settled_at = now()
  where id = p_bet_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'settle_bet',
    'bet',
    p_bet_id::text,
    jsonb_build_object(
      'outcome', p_outcome,
      'user_id', v_bet.user_id,
      'stake', v_bet.stake,
      'odds', v_bet.odds,
      'credit', v_credit,
      'liability_released', v_bet.liability
    )
  );

  return jsonb_build_object(
    'success', true,
    'outcome', p_outcome,
    'credit', v_credit,
    'balance', v_result->>'balance'
  );
end;
$$;

-- ------------------------------------------------------------------------------
-- 5. approve_deposit(deposit_id, admin_id)
-- ------------------------------------------------------------------------------
create or replace function public.approve_deposit(
  p_deposit_id uuid,
  p_admin_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dep public.deposit_requests%rowtype;
  v_result jsonb;
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  select * into v_dep from public.deposit_requests where id = p_deposit_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Deposit request not found');
  end if;

  if v_dep.status <> 'pending' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_PROCESSED', 'message', 'Deposit already ' || v_dep.status);
  end if;

  v_result := public.process_wallet_credit(
    v_dep.user_id,
    v_dep.amount,
    'deposit_' || v_dep.id::text,
    'deposit',
    'Deposit approved (' || v_dep.method || ')',
    0,
    null
  );

  if not (v_result->>'success')::boolean then
    return v_result;
  end if;

  update public.deposit_requests
  set status = 'approved', processed_at = now()
  where id = p_deposit_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'approve_deposit',
    'deposit_request',
    p_deposit_id::text,
    jsonb_build_object('user_id', v_dep.user_id, 'amount', v_dep.amount, 'method', v_dep.method)
  );

  return jsonb_build_object('success', true, 'balance', v_result->>'balance');
end;
$$;

-- ------------------------------------------------------------------------------
-- 6. reject_deposit(deposit_id, admin_id, reason)
-- ------------------------------------------------------------------------------
create or replace function public.reject_deposit(
  p_deposit_id uuid,
  p_admin_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dep public.deposit_requests%rowtype;
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  select * into v_dep from public.deposit_requests where id = p_deposit_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Deposit request not found');
  end if;

  if v_dep.status <> 'pending' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_PROCESSED', 'message', 'Deposit already ' || v_dep.status);
  end if;

  update public.deposit_requests
  set status = 'rejected', processed_at = now()
  where id = p_deposit_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'reject_deposit',
    'deposit_request',
    p_deposit_id::text,
    jsonb_build_object('user_id', v_dep.user_id, 'amount', v_dep.amount, 'reason', coalesce(p_reason, ''))
  );

  return jsonb_build_object('success', true);
end;
$$;

-- ------------------------------------------------------------------------------
-- 7. approve_withdrawal(withdrawal_id, admin_id)
-- ------------------------------------------------------------------------------
create or replace function public.approve_withdrawal(
  p_withdrawal_id uuid,
  p_admin_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wd public.withdrawal_requests%rowtype;
  v_result jsonb;
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  select * into v_wd from public.withdrawal_requests where id = p_withdrawal_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Withdrawal request not found');
  end if;

  if v_wd.status <> 'pending' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_PROCESSED', 'message', 'Withdrawal already ' || v_wd.status);
  end if;

  v_result := public.process_wallet_debit(
    v_wd.user_id,
    v_wd.amount,
    'withdrawal_' || v_wd.id::text,
    'Withdrawal approved',
    false,
    null
  );

  if not (v_result->>'success')::boolean then
    return v_result;
  end if;

  -- Reclassify the ledger row from bet_debit (the generic debit type) to 'withdrawal'
  update public.wallet_transactions
  set type = 'withdrawal'
  where reference_id = 'withdrawal_' || v_wd.id::text;

  update public.withdrawal_requests
  set status = 'approved', processed_at = now()
  where id = p_withdrawal_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'approve_withdrawal',
    'withdrawal_request',
    p_withdrawal_id::text,
    jsonb_build_object('user_id', v_wd.user_id, 'amount', v_wd.amount)
  );

  return jsonb_build_object('success', true, 'balance', v_result->>'balance');
end;
$$;

-- ------------------------------------------------------------------------------
-- 8. reject_withdrawal(withdrawal_id, admin_id, reason)
-- ------------------------------------------------------------------------------
create or replace function public.reject_withdrawal(
  p_withdrawal_id uuid,
  p_admin_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wd public.withdrawal_requests%rowtype;
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  select * into v_wd from public.withdrawal_requests where id = p_withdrawal_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Withdrawal request not found');
  end if;

  if v_wd.status <> 'pending' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_PROCESSED', 'message', 'Withdrawal already ' || v_wd.status);
  end if;

  update public.withdrawal_requests
  set status = 'rejected', processed_at = now()
  where id = p_withdrawal_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'reject_withdrawal',
    'withdrawal_request',
    p_withdrawal_id::text,
    jsonb_build_object('user_id', v_wd.user_id, 'amount', v_wd.amount, 'reason', coalesce(p_reason, ''))
  );

  return jsonb_build_object('success', true);
end;
$$;

-- ------------------------------------------------------------------------------
-- 9. admin_adjust_balance(user_id, delta, reason, admin_id)
--    Positive delta -> credit; negative delta -> debit (if balance >= abs(delta)).
-- ------------------------------------------------------------------------------
create or replace function public.admin_adjust_balance(
  p_user_id uuid,
  p_delta numeric,
  p_reason text,
  p_admin_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text;
  v_result jsonb;
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  if p_delta = 0 then
    return jsonb_build_object('success', false, 'code', 'INVALID_AMOUNT', 'message', 'delta cannot be zero');
  end if;

  v_ref := 'adj_' || gen_random_uuid()::text;

  if p_delta > 0 then
    v_result := public.process_wallet_credit(
      p_user_id,
      p_delta,
      v_ref,
      'bonus',
      coalesce(p_reason, 'Manual admin adjustment'),
      0,
      null
    );
  else
    v_result := public.process_wallet_debit(
      p_user_id,
      abs(p_delta),
      v_ref,
      coalesce(p_reason, 'Manual admin adjustment'),
      false,
      null
    );
  end if;

  if not (v_result->>'success')::boolean then
    return v_result;
  end if;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'admin_adjust_balance',
    'user',
    p_user_id::text,
    jsonb_build_object('delta', p_delta, 'reason', coalesce(p_reason, ''), 'reference_id', v_ref)
  );

  return jsonb_build_object('success', true, 'balance', v_result->>'balance');
end;
$$;

-- ------------------------------------------------------------------------------
-- 10. admin_set_user_status(user_id, status, admin_id)
-- ------------------------------------------------------------------------------
create or replace function public.admin_set_user_status(
  p_user_id uuid,
  p_status text,
  p_admin_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(p_admin_id) then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Admin role required');
  end if;

  if p_status not in ('active', 'suspended', 'blocked') then
    return jsonb_build_object('success', false, 'code', 'INVALID_STATUS', 'message', 'status must be active, suspended, or blocked');
  end if;

  update public.profiles
  set status = p_status, updated_at = now()
  where id = p_user_id;

  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'User not found');
  end if;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_admin_id,
    'admin_set_user_status',
    'user',
    p_user_id::text,
    jsonb_build_object('status', p_status)
  );

  return jsonb_build_object('success', true, 'status', p_status);
end;
$$;
