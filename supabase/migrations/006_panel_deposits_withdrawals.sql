-- ==============================================================================
-- 006 — Panel-level deposit/withdrawal management
-- Agents and masters can approve/reject their downline players' requests.
-- Uses is_ancestor_of() (from 004) for downline validation.
-- Run AFTER 005_fix_distribute_credit.sql.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Helper: is_panel_actor(uid) — true for agent/master/admin/super_admin
-- ------------------------------------------------------------------------------
create or replace function public.is_panel_actor(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('agent', 'master', 'admin', 'super_admin')
  );
$$;

-- ------------------------------------------------------------------------------
-- panel_approve_deposit(deposit_id, actor_id)
-- Actor must be agent/master/admin/super_admin AND an ancestor of the user.
-- Admins & super admins bypass the downline check.
-- ------------------------------------------------------------------------------
create or replace function public.panel_approve_deposit(
  p_deposit_id uuid,
  p_actor_id   uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dep    public.deposit_requests%rowtype;
  v_actor  public.profiles%rowtype;
  v_result jsonb;
begin
  select * into v_actor from public.profiles where id = p_actor_id;
  if not found or v_actor.role not in ('agent', 'master', 'admin', 'super_admin') then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Agent or higher role required');
  end if;

  select * into v_dep from public.deposit_requests where id = p_deposit_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Deposit request not found');
  end if;

  -- Downline check (skip for admin / super_admin)
  if v_actor.role not in ('admin', 'super_admin') then
    if not public.is_ancestor_of(p_actor_id, v_dep.user_id) then
      return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'User is not in your downline');
    end if;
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
    p_actor_id,
    'panel_approve_deposit',
    'deposit_request',
    p_deposit_id::text,
    jsonb_build_object('user_id', v_dep.user_id, 'amount', v_dep.amount, 'method', v_dep.method)
  );

  return jsonb_build_object('success', true, 'balance', v_result->>'balance');
end;
$$;

-- ------------------------------------------------------------------------------
-- panel_reject_deposit(deposit_id, actor_id, reason)
-- ------------------------------------------------------------------------------
create or replace function public.panel_reject_deposit(
  p_deposit_id uuid,
  p_actor_id   uuid,
  p_reason     text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dep   public.deposit_requests%rowtype;
  v_actor public.profiles%rowtype;
begin
  select * into v_actor from public.profiles where id = p_actor_id;
  if not found or v_actor.role not in ('agent', 'master', 'admin', 'super_admin') then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Agent or higher role required');
  end if;

  select * into v_dep from public.deposit_requests where id = p_deposit_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Deposit request not found');
  end if;

  if v_actor.role not in ('admin', 'super_admin') then
    if not public.is_ancestor_of(p_actor_id, v_dep.user_id) then
      return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'User is not in your downline');
    end if;
  end if;

  if v_dep.status <> 'pending' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_PROCESSED', 'message', 'Deposit already ' || v_dep.status);
  end if;

  update public.deposit_requests
     set status = 'rejected', processed_at = now()
   where id = p_deposit_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_actor_id,
    'panel_reject_deposit',
    'deposit_request',
    p_deposit_id::text,
    jsonb_build_object('user_id', v_dep.user_id, 'amount', v_dep.amount, 'reason', coalesce(p_reason, ''))
  );

  return jsonb_build_object('success', true);
end;
$$;

-- ------------------------------------------------------------------------------
-- panel_approve_withdrawal(withdrawal_id, actor_id)
-- ------------------------------------------------------------------------------
create or replace function public.panel_approve_withdrawal(
  p_withdrawal_id uuid,
  p_actor_id      uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wd    public.withdrawal_requests%rowtype;
  v_actor public.profiles%rowtype;
  v_result jsonb;
begin
  select * into v_actor from public.profiles where id = p_actor_id;
  if not found or v_actor.role not in ('agent', 'master', 'admin', 'super_admin') then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Agent or higher role required');
  end if;

  select * into v_wd from public.withdrawal_requests where id = p_withdrawal_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Withdrawal request not found');
  end if;

  if v_actor.role not in ('admin', 'super_admin') then
    if not public.is_ancestor_of(p_actor_id, v_wd.user_id) then
      return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'User is not in your downline');
    end if;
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

  -- Reclassify ledger entry type
  update public.wallet_transactions
     set type = 'withdrawal'
   where reference_id = 'withdrawal_' || v_wd.id::text;

  update public.withdrawal_requests
     set status = 'approved', processed_at = now()
   where id = p_withdrawal_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_actor_id,
    'panel_approve_withdrawal',
    'withdrawal_request',
    p_withdrawal_id::text,
    jsonb_build_object('user_id', v_wd.user_id, 'amount', v_wd.amount)
  );

  return jsonb_build_object('success', true, 'balance', v_result->>'balance');
end;
$$;

-- ------------------------------------------------------------------------------
-- panel_reject_withdrawal(withdrawal_id, actor_id, reason)
-- ------------------------------------------------------------------------------
create or replace function public.panel_reject_withdrawal(
  p_withdrawal_id uuid,
  p_actor_id      uuid,
  p_reason        text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wd    public.withdrawal_requests%rowtype;
  v_actor public.profiles%rowtype;
begin
  select * into v_actor from public.profiles where id = p_actor_id;
  if not found or v_actor.role not in ('agent', 'master', 'admin', 'super_admin') then
    return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'Agent or higher role required');
  end if;

  select * into v_wd from public.withdrawal_requests where id = p_withdrawal_id for update;
  if not found then
    return jsonb_build_object('success', false, 'code', 'NOT_FOUND', 'message', 'Withdrawal request not found');
  end if;

  if v_actor.role not in ('admin', 'super_admin') then
    if not public.is_ancestor_of(p_actor_id, v_wd.user_id) then
      return jsonb_build_object('success', false, 'code', 'FORBIDDEN', 'message', 'User is not in your downline');
    end if;
  end if;

  if v_wd.status <> 'pending' then
    return jsonb_build_object('success', false, 'code', 'ALREADY_PROCESSED', 'message', 'Withdrawal already ' || v_wd.status);
  end if;

  update public.withdrawal_requests
     set status = 'rejected', processed_at = now()
   where id = p_withdrawal_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, metadata)
  values (
    p_actor_id,
    'panel_reject_withdrawal',
    'withdrawal_request',
    p_withdrawal_id::text,
    jsonb_build_object('user_id', v_wd.user_id, 'amount', v_wd.amount, 'reason', coalesce(p_reason, ''))
  );

  return jsonb_build_object('success', true);
end;
$$;

-- ------------------------------------------------------------------------------
-- RLS: agents and masters can read deposit/withdrawal requests for their downline
-- (service-role API bypasses RLS, but useful for direct Supabase access)
-- ------------------------------------------------------------------------------
drop policy if exists "Panel actors read downline deposits" on public.deposit_requests;
create policy "Panel actors read downline deposits" on public.deposit_requests
  for select using (public.is_ancestor_of(auth.uid(), user_id));

drop policy if exists "Panel actors read downline withdrawals" on public.withdrawal_requests;
create policy "Panel actors read downline withdrawals" on public.withdrawal_requests
  for select using (public.is_ancestor_of(auth.uid(), user_id));
