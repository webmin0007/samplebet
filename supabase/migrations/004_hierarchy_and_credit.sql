-- ==============================================================================
-- LOTUS777 / Reddy66 - Phase 3 Hierarchy & Credit Distribution
-- Adds role hierarchy: super_admin -> admin -> master -> agent -> user
-- Each level has a credit_balance it can distribute to its direct children.
-- Super admin credit is unlimited (not deducted on distribute).
-- Run AFTER 003_phase2_rg_bonus.sql.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Expand role enum and add hierarchy columns
-- ------------------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('user', 'agent', 'master', 'admin', 'super_admin'));

alter table public.profiles add column if not exists parent_id uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists credit_balance numeric(14, 2) not null default 0.00;
alter table public.profiles add column if not exists commission_pct numeric(5, 2) not null default 0.00
  check (commission_pct >= 0 and commission_pct <= 100);

create index if not exists idx_profiles_parent on public.profiles(parent_id);
create index if not exists idx_profiles_role on public.profiles(role);

-- ------------------------------------------------------------------------------
-- 2. Credit transfers ledger (audit trail for hierarchy credit movement)
-- ------------------------------------------------------------------------------
create table if not exists public.credit_transfers (
  id uuid default gen_random_uuid() primary key,
  from_user_id uuid references public.profiles(id) on delete set null,
  to_user_id uuid references public.profiles(id) on delete set null not null,
  amount numeric(14, 2) not null check (amount > 0),
  from_balance_before numeric(14, 2),
  from_balance_after numeric(14, 2),
  to_balance_before numeric(14, 2),
  to_balance_after numeric(14, 2),
  direction text not null check (direction in ('distribute', 'reclaim')),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_transfers_from on public.credit_transfers(from_user_id, created_at desc);
create index if not exists idx_credit_transfers_to on public.credit_transfers(to_user_id, created_at desc);

alter table public.credit_transfers enable row level security;

drop policy if exists "Admins read all credit transfers" on public.credit_transfers;
create policy "Admins read all credit transfers" on public.credit_transfers
  for select using (public.is_admin(auth.uid()));

drop policy if exists "Users read own credit transfers" on public.credit_transfers;
create policy "Users read own credit transfers" on public.credit_transfers
  for select using (auth.uid() = from_user_id or auth.uid() = to_user_id);

-- ------------------------------------------------------------------------------
-- 3. Role helper functions
-- ------------------------------------------------------------------------------
create or replace function public.get_role(uid uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = uid;
$$;

create or replace function public.is_super_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles where id = uid and role = 'super_admin');
$$;

-- Recursive downline: all descendants of a user (any depth)
create or replace function public.get_downline_ids(p_user_id uuid)
returns table(id uuid, role text, username text, depth int)
language sql
stable
security definer
set search_path = public
as $$
  with recursive downline as (
    select p.id, p.role, p.username, 1 as depth
    from public.profiles p
    where p.parent_id = p_user_id
    union all
    select p.id, p.role, p.username, d.depth + 1
    from public.profiles p
    inner join downline d on p.parent_id = d.id
  )
  select * from downline;
$$;

-- Role order for validation: super_admin(5) > admin(4) > master(3) > agent(2) > user(1)
create or replace function public.role_level(r text)
returns int
language sql
immutable
as $$
  select case r
    when 'super_admin' then 5
    when 'admin' then 4
    when 'master' then 3
    when 'agent' then 2
    when 'user' then 1
    else 0
  end;
$$;

-- ------------------------------------------------------------------------------
-- 4. distribute_credit RPC — transfer credit from parent to direct child
--    - For super_admin: credit is unlimited (creates credit)
--    - For others: deducts from their credit_balance
--    - If recipient is role='user': credit flows to wallets.balance (via wallet_credit)
--    - Otherwise: increments recipient's credit_balance
-- ------------------------------------------------------------------------------
create or replace function public.distribute_credit(
  p_from_id uuid,
  p_to_id uuid,
  p_amount numeric,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_from public.profiles%rowtype;
  v_to public.profiles%rowtype;
  v_from_before numeric(14, 2);
  v_from_after numeric(14, 2);
  v_to_before numeric(14, 2);
  v_to_after numeric(14, 2);
  v_wallet_result jsonb;
begin
  if p_amount is null or p_amount <= 0 then
    return jsonb_build_object('success', false, 'code', 'INVALID_AMOUNT', 'message', 'Amount must be positive');
  end if;

  select * into v_from from public.profiles where id = p_from_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'FROM_NOT_FOUND', 'message', 'Sender not found');
  end if;

  select * into v_to from public.profiles where id = p_to_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'TO_NOT_FOUND', 'message', 'Recipient not found');
  end if;

  -- Validate parent-child relationship
  if v_to.parent_id is distinct from p_from_id and v_from.role <> 'super_admin' then
    return jsonb_build_object('success', false, 'code', 'NOT_IN_DOWNLINE', 'message', 'Recipient is not your direct child');
  end if;

  -- Validate role order: sender role must be higher than recipient role
  if role_level(v_from.role) <= role_level(v_to.role) then
    return jsonb_build_object('success', false, 'code', 'INVALID_ROLE_ORDER', 'message', 'Cannot distribute to equal or higher role');
  end if;

  v_from_before := v_from.credit_balance;
  v_to_before := v_to.credit_balance;

  -- Debit sender (unless super_admin — super_admin creates credit)
  if v_from.role <> 'super_admin' then
    if v_from.credit_balance < p_amount then
      return jsonb_build_object('success', false, 'code', 'INSUFFICIENT_CREDIT', 'message', 'Insufficient credit to distribute');
    end if;
    update public.profiles
      set credit_balance = credit_balance - p_amount,
          updated_at = now()
      where id = p_from_id;
    v_from_after := v_from_before - p_amount;
  else
    v_from_after := v_from_before; -- super_admin unchanged
  end if;

  -- Credit recipient
  if v_to.role = 'user' then
    -- Flow into wallet (uses existing atomic credit path)
    v_wallet_result := public.process_wallet_credit(
      p_to_id,
      p_amount,
      'credit_dist_' || gen_random_uuid()::text,
      'deposit',
      coalesce(nullif(p_note, ''), 'Credit distribution from ' || v_from.username),
      0
    );
    if (v_wallet_result->>'success')::boolean is not true then
      -- Roll back the sender debit if wallet credit failed
      if v_from.role <> 'super_admin' then
        update public.profiles
          set credit_balance = credit_balance + p_amount,
              updated_at = now()
          where id = p_from_id;
      end if;
      return jsonb_build_object('success', false, 'code', 'WALLET_CREDIT_FAILED', 'message', 'Wallet credit failed', 'detail', v_wallet_result);
    end if;
    v_to_after := v_to_before; -- credit_balance stays; money went to wallet
  else
    update public.profiles
      set credit_balance = credit_balance + p_amount,
          updated_at = now()
      where id = p_to_id;
    v_to_after := v_to_before + p_amount;
  end if;

  insert into public.credit_transfers (
    from_user_id, to_user_id, amount,
    from_balance_before, from_balance_after,
    to_balance_before, to_balance_after,
    direction, note
  ) values (
    p_from_id, p_to_id, p_amount,
    v_from_before, v_from_after,
    v_to_before, v_to_after,
    'distribute', nullif(p_note, '')
  );

  return jsonb_build_object(
    'success', true,
    'from_balance', v_from_after,
    'to_balance', case when v_to.role = 'user' then null else v_to_after end,
    'wallet_credited', v_to.role = 'user'
  );
end;
$$;

-- ------------------------------------------------------------------------------
-- 5. reclaim_credit RPC — parent pulls credit back from direct child
--    Only works on credit_balance (not on user wallets — withdrawals are separate)
-- ------------------------------------------------------------------------------
create or replace function public.reclaim_credit(
  p_parent_id uuid,
  p_child_id uuid,
  p_amount numeric,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_parent public.profiles%rowtype;
  v_child public.profiles%rowtype;
  v_parent_before numeric(14, 2);
  v_parent_after numeric(14, 2);
  v_child_before numeric(14, 2);
  v_child_after numeric(14, 2);
begin
  if p_amount is null or p_amount <= 0 then
    return jsonb_build_object('success', false, 'code', 'INVALID_AMOUNT', 'message', 'Amount must be positive');
  end if;

  select * into v_parent from public.profiles where id = p_parent_id for update;
  select * into v_child from public.profiles where id = p_child_id for update;

  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Account not found');
  end if;

  if v_child.parent_id is distinct from p_parent_id then
    return jsonb_build_object('success', false, 'code', 'NOT_IN_DOWNLINE', 'message', 'Child is not under you');
  end if;

  if v_child.role = 'user' then
    return jsonb_build_object('success', false, 'code', 'CANNOT_RECLAIM_USER', 'message', 'User wallet withdrawal must go through withdrawal request flow');
  end if;

  if v_child.credit_balance < p_amount then
    return jsonb_build_object('success', false, 'code', 'INSUFFICIENT_CREDIT', 'message', 'Child does not have enough credit to reclaim');
  end if;

  v_parent_before := v_parent.credit_balance;
  v_child_before := v_child.credit_balance;

  update public.profiles
    set credit_balance = credit_balance - p_amount, updated_at = now()
    where id = p_child_id;
  v_child_after := v_child_before - p_amount;

  if v_parent.role <> 'super_admin' then
    update public.profiles
      set credit_balance = credit_balance + p_amount, updated_at = now()
      where id = p_parent_id;
    v_parent_after := v_parent_before + p_amount;
  else
    v_parent_after := v_parent_before; -- super_admin discards reclaimed credit
  end if;

  insert into public.credit_transfers (
    from_user_id, to_user_id, amount,
    from_balance_before, from_balance_after,
    to_balance_before, to_balance_after,
    direction, note
  ) values (
    p_child_id, p_parent_id, p_amount,
    v_child_before, v_child_after,
    v_parent_before, v_parent_after,
    'reclaim', nullif(p_note, '')
  );

  return jsonb_build_object('success', true, 'parent_balance', v_parent_after, 'child_balance', v_child_after);
end;
$$;

-- ------------------------------------------------------------------------------
-- 6. create_downline_account RPC — parent creates a child account
--    Note: this creates the profile row only. auth.users must be created
--    separately via admin API route (uses service role).
-- ------------------------------------------------------------------------------
create or replace function public.link_downline_profile(
  p_parent_id uuid,
  p_child_id uuid,
  p_role text,
  p_commission_pct numeric default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_parent public.profiles%rowtype;
begin
  select * into v_parent from public.profiles where id = p_parent_id;
  if not found then
    return jsonb_build_object('success', false, 'message', 'Parent not found');
  end if;

  if p_role not in ('admin', 'master', 'agent', 'user') then
    return jsonb_build_object('success', false, 'message', 'Invalid role');
  end if;

  if role_level(v_parent.role) <= role_level(p_role) then
    return jsonb_build_object('success', false, 'message', 'Cannot create equal or higher role');
  end if;

  update public.profiles
    set parent_id = p_parent_id,
        role = p_role,
        commission_pct = coalesce(p_commission_pct, 0),
        updated_at = now()
    where id = p_child_id;

  return jsonb_build_object('success', true);
end;
$$;

-- ------------------------------------------------------------------------------
-- 7. Downline KPI aggregator (dashboard statistics)
-- ------------------------------------------------------------------------------
create or replace function public.get_downline_stats(p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_downline_ids uuid[];
  v_user_count int;
  v_agent_count int;
  v_master_count int;
  v_total_balance numeric(14, 2);
  v_total_exposure numeric(14, 2);
  v_open_bets int;
  v_today_turnover numeric(14, 2);
  v_pending_deposits int;
  v_pending_withdrawals int;
begin
  select array_agg(id) into v_downline_ids
  from public.get_downline_ids(p_user_id);

  if v_downline_ids is null then
    v_downline_ids := array[]::uuid[];
  end if;

  select
    count(*) filter (where role = 'user'),
    count(*) filter (where role = 'agent'),
    count(*) filter (where role = 'master')
  into v_user_count, v_agent_count, v_master_count
  from public.profiles
  where id = any(v_downline_ids);

  select coalesce(sum(balance), 0), coalesce(sum(exposure), 0)
  into v_total_balance, v_total_exposure
  from public.wallets
  where user_id = any(v_downline_ids);

  select count(*) into v_open_bets
  from public.bets
  where user_id = any(v_downline_ids) and status = 'open';

  select coalesce(sum(stake), 0) into v_today_turnover
  from public.bets
  where user_id = any(v_downline_ids)
    and created_at >= date_trunc('day', now());

  select count(*) into v_pending_deposits
  from public.deposit_requests
  where user_id = any(v_downline_ids) and status = 'pending';

  select count(*) into v_pending_withdrawals
  from public.withdrawal_requests
  where user_id = any(v_downline_ids) and status = 'pending';

  return jsonb_build_object(
    'users_count', v_user_count,
    'agents_count', v_agent_count,
    'masters_count', v_master_count,
    'downline_wallet_balance', v_total_balance,
    'downline_exposure', v_total_exposure,
    'open_bets', v_open_bets,
    'today_turnover', v_today_turnover,
    'pending_deposits', v_pending_deposits,
    'pending_withdrawals', v_pending_withdrawals
  );
end;
$$;

-- ------------------------------------------------------------------------------
-- 8. Turnover series for chart (last N days)
-- ------------------------------------------------------------------------------
create or replace function public.get_downline_turnover_series(p_user_id uuid, p_days int default 7)
returns table(day date, turnover numeric, bet_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  with downline as (
    select id from public.get_downline_ids(p_user_id)
  ),
  days as (
    select generate_series(
      date_trunc('day', now() - make_interval(days => p_days - 1))::date,
      date_trunc('day', now())::date,
      interval '1 day'
    )::date as d
  )
  select
    days.d,
    coalesce(sum(b.stake), 0) as turnover,
    count(b.id) as bet_count
  from days
  left join public.bets b
    on date_trunc('day', b.created_at)::date = days.d
    and b.user_id in (select id from downline)
  group by days.d
  order by days.d;
$$;

-- ------------------------------------------------------------------------------
-- 9. RLS updates — allow upstream (parent chain) to read descendants
-- ------------------------------------------------------------------------------
create or replace function public.is_ancestor_of(p_ancestor uuid, p_descendant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.get_downline_ids(p_ancestor) where id = p_descendant
  );
$$;

-- Profiles: ancestor can view descendant profiles
drop policy if exists "Ancestors can read descendants" on public.profiles;
create policy "Ancestors can read descendants" on public.profiles
  for select using (public.is_ancestor_of(auth.uid(), id));

-- Wallets: ancestor can view descendant wallet
drop policy if exists "Ancestors can read descendant wallets" on public.wallets;
create policy "Ancestors can read descendant wallets" on public.wallets
  for select using (public.is_ancestor_of(auth.uid(), user_id));

-- Bets: ancestor can view descendant bets
drop policy if exists "Ancestors can read descendant bets" on public.bets;
create policy "Ancestors can read descendant bets" on public.bets
  for select using (public.is_ancestor_of(auth.uid(), user_id));

-- Wallet tx: ancestor can view descendant wallet transactions
drop policy if exists "Ancestors can read descendant tx" on public.wallet_transactions;
create policy "Ancestors can read descendant tx" on public.wallet_transactions
  for select using (public.is_ancestor_of(auth.uid(), user_id));

-- ------------------------------------------------------------------------------
-- 10. Promote one super_admin (change UUID to your own account)
--     Super admin has unlimited credit distribution capability.
-- ------------------------------------------------------------------------------
-- Uncomment & replace UUID after running this migration:
-- update public.profiles set role = 'super_admin' where id = '<YOUR-UUID>';
