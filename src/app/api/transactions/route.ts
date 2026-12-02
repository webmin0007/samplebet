import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

interface TransactionPostBody {
  action: 'deposit_request' | 'withdrawal_account' | 'withdrawal_request';
  amount?: number;
  method?: string;
  providerOption?: string;
  utrOrRef?: string;
  accountId?: string;
  account?: {
    method: 'BANK' | 'CRYPTO';
    providerOption?: string;
    displayName?: string;
    accountNumber?: string;
    holderName?: string;
    bankName?: string;
    branchName?: string;
    ifscCode?: string;
    cryptoCurrency?: string;
    walletAddress?: string;
  };
}

export const GET = withAuth(async ({ ctx }) => {
  const [txRes, depRes, accRes, wdRes] = await Promise.all([
    ctx.supabase
      .from('wallet_transactions')
      .select('*')
      .eq('user_id', ctx.user.id)
      .order('created_at', { ascending: false })
      .limit(100),
    ctx.supabase
      .from('deposit_requests')
      .select('*')
      .eq('user_id', ctx.user.id)
      .order('created_at', { ascending: false })
      .limit(50),
    ctx.supabase
      .from('withdrawal_accounts')
      .select('*')
      .eq('user_id', ctx.user.id)
      .order('created_at', { ascending: false }),
    ctx.supabase
      .from('withdrawal_requests')
      .select('*')
      .eq('user_id', ctx.user.id)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  return NextResponse.json({
    success: true,
    mode: 'supabase',
    transactions: txRes.data || [],
    depositRequests: depRes.data || [],
    withdrawalAccounts: accRes.data || [],
    withdrawalRequests: wdRes.data || [],
  });
});

export const POST = withAuth(async ({ req, ctx }) => {
  let body: TransactionPostBody;
  try {
    body = (await req.json()) as TransactionPostBody;
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
  }

  if (body.action === 'deposit_request') {
    if (!body.amount || body.amount <= 0 || !body.method) {
      return NextResponse.json(
        { success: false, message: 'Valid amount and method are required' },
        { status: 400 }
      );
    }

    const { data, error } = await ctx.supabase
      .from('deposit_requests')
      .insert({
        user_id: ctx.user.id,
        amount: body.amount,
        method: body.method,
        provider_option: body.providerOption || 'Option 1',
        utr_or_ref: body.utrOrRef || null,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, mode: 'supabase', data });
  }

  if (body.action === 'withdrawal_account' && body.account) {
    const acc = body.account;
    const { data, error } = await ctx.supabase
      .from('withdrawal_accounts')
      .insert({
        user_id: ctx.user.id,
        method: acc.method,
        provider_option: acc.providerOption || 'Option 1',
        display_name: acc.displayName || null,
        account_number: acc.accountNumber || null,
        holder_name: acc.holderName || null,
        bank_name: acc.bankName || null,
        branch_name: acc.branchName || null,
        ifsc_code: acc.ifscCode || null,
        crypto_currency: acc.cryptoCurrency || null,
        wallet_address: acc.walletAddress || null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, mode: 'supabase', data });
  }

  if (body.action === 'withdrawal_request') {
    if (!body.amount || body.amount <= 0 || !body.accountId) {
      return NextResponse.json(
        { success: false, message: 'Valid amount and accountId are required' },
        { status: 400 }
      );
    }

    const { data: acc, error: accErr } = await ctx.supabase
      .from('withdrawal_accounts')
      .select('id')
      .eq('id', body.accountId)
      .eq('user_id', ctx.user.id)
      .single();

    if (accErr || !acc) {
      return NextResponse.json(
        { success: false, message: 'Withdrawal account not found' },
        { status: 404 }
      );
    }

    const { data, error } = await ctx.supabase
      .from('withdrawal_requests')
      .insert({
        user_id: ctx.user.id,
        account_id: body.accountId,
        amount: body.amount,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, mode: 'supabase', data });
  }

  return NextResponse.json({ success: false, message: 'Unsupported action' }, { status: 400 });
});
