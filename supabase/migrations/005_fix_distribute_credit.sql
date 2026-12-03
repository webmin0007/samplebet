-- Hotfix: correct argument order in process_wallet_credit call inside distribute_credit.
-- The original 004 migration passed (description, 0, 'deposit') but the function
-- expects (p_type text, p_description text, p_release_exposure numeric).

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
    -- Flow into wallet: correct arg order is (uuid, numeric, text, p_type, p_description, p_release_exposure)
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
