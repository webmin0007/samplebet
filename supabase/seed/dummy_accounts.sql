-- ==============================================================================
-- LOTUS777 / Reddy66 - Dummy Account Seed
-- Creates 1 admin + 1 agent + 2 users with known passwords, then promotes roles
-- and seeds one pending deposit + one pending withdrawal so the admin panel has
-- sample data to work with immediately.
--
-- Run in: Supabase Dashboard -> SQL Editor -> New Query
-- SAFE TO RE-RUN (uses ON CONFLICT DO NOTHING / idempotent updates).
--
-- ⚠️  Passwords in this file are for LOCAL DEMO USE ONLY. Change immediately
--     in production or delete the accounts.
-- ==============================================================================

-- ---- 1. Admin: admin@reddy66.local / Admin@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated', 'authenticated',
  'admin@reddy66.local',
  crypt('Admin@1234', gen_salt('bf')),
  now(),
  '{"username":"admin","full_name":"Site Administrator"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- ---- 2. Agent: agent@reddy66.local / Agent@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-2222-2222-222222222222',
  'authenticated', 'authenticated',
  'agent@reddy66.local',
  crypt('Agent@1234', gen_salt('bf')),
  now(),
  '{"username":"agent","full_name":"Super Agent","phone":"9111100001"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- ---- 3. Regular user: user1@reddy66.local / User@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '33333333-3333-3333-3333-333333333333',
  'authenticated', 'authenticated',
  'user1@reddy66.local',
  crypt('User@1234', gen_salt('bf')),
  now(),
  '{"username":"alice","full_name":"Alice Player","phone":"9876500011"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- ---- 4. Regular user: user2@reddy66.local / User@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '44444444-4444-4444-4444-444444444444',
  'authenticated', 'authenticated',
  'user2@reddy66.local',
  crypt('User@1234', gen_salt('bf')),
  now(),
  '{"username":"bob","full_name":"Bob Player","phone":"9876500022"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- ---- 5. Test user: webmtechnologyservice@gmail.com / pass@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '55555555-5555-5555-5555-555555555555',
  'authenticated', 'authenticated',
  'webmtechnologyservice@gmail.com',
  crypt('pass@1234', gen_salt('bf')),
  now(),
  '{"username":"dummyuser12","full_name":"Dummy User","phone":"8877009913"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- ---- Promote roles ----
UPDATE public.profiles SET role = 'admin' WHERE id = '11111111-1111-1111-1111-111111111111';
UPDATE public.profiles SET role = 'agent' WHERE id = '22222222-2222-2222-2222-222222222222';

-- ---- Give the test users a starting balance for exploration ----
UPDATE public.wallets SET balance = 50000.00 WHERE user_id = '33333333-3333-3333-3333-333333333333';
UPDATE public.wallets SET balance = 50000.00 WHERE user_id = '44444444-4444-4444-4444-444444444444';
UPDATE public.wallets SET balance = 50000.00 WHERE user_id = '55555555-5555-5555-5555-555555555555';

-- Also log those credits to the ledger so account statement shows them
INSERT INTO public.wallet_transactions (
  user_id, amount, type, reference_id, description, balance_before, balance_after
)
VALUES
  ('33333333-3333-3333-3333-333333333333', 50000.00, 'deposit', 'seed_dep_user1',
   'Initial seed deposit', 0, 50000.00),
  ('44444444-4444-4444-4444-444444444444', 50000.00, 'deposit', 'seed_dep_user2',
   'Initial seed deposit', 0, 50000.00),
  ('55555555-5555-5555-5555-555555555555', 50000.00, 'deposit', 'seed_dep_user5',
   'Initial seed deposit', 0, 50000.00)
ON CONFLICT (reference_id) DO NOTHING;

-- ---- Seed one pending deposit so admin panel has sample data ----
INSERT INTO public.deposit_requests (
  id, user_id, amount, method, provider_option, utr_or_ref, status
)
VALUES (
  '55555555-aaaa-aaaa-aaaa-555555555555',
  '33333333-3333-3333-3333-333333333333',
  10000.00, 'UPI', 'Option 1', 'UTR123456789', 'pending'
) ON CONFLICT (id) DO NOTHING;

-- ---- Seed one withdrawal account + one pending withdrawal ----
INSERT INTO public.withdrawal_accounts (
  id, user_id, method, provider_option, display_name, account_number,
  holder_name, bank_name, branch_name, ifsc_code
)
VALUES (
  '66666666-bbbb-bbbb-bbbb-666666666666',
  '44444444-4444-4444-4444-444444444444',
  'BANK', 'Option 1', 'HDFC Savings', '000111222333',
  'Bob Player', 'HDFC Bank', 'Mumbai', 'HDFC0001234'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.withdrawal_requests (
  id, user_id, account_id, amount, status
)
VALUES (
  '77777777-cccc-cccc-cccc-777777777777',
  '44444444-4444-4444-4444-444444444444',
  '66666666-bbbb-bbbb-bbbb-666666666666',
  5000.00, 'pending'
) ON CONFLICT (id) DO NOTHING;
