-- ==============================================================================
-- LOTUS777 / Reddy66 - Hierarchy Test Accounts
-- Creates 1 master + 1 agent-under-master + 1 user-under-agent
-- Also promotes admin@reddy66.local to super_admin for testing.
-- Run AFTER 004_hierarchy_and_credit.sql (which adds parent_id, credit_balance).
-- ==============================================================================

-- ---- Promote existing admin to super_admin ----
UPDATE public.profiles SET role = 'super_admin' WHERE id = '11111111-1111-1111-1111-111111111111';

-- ---- 0. Admin: admin1@reddy66.local / Admin@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '99999999-9999-9999-9999-999999999999',
  'authenticated', 'authenticated',
  'admin1@reddy66.local',
  crypt('Admin@1234', gen_salt('bf')),
  now(),
  '{"username":"admin1","full_name":"Admin One","phone":"9111100051"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- Link admin1 under super_admin + give 50,00,000 credit
UPDATE public.profiles
  SET role = 'admin',
      parent_id = '11111111-1111-1111-1111-111111111111',
      credit_balance = 5000000.00,
      commission_pct = 10.00
  WHERE id = '99999999-9999-9999-9999-999999999999';

-- ---- 1. Master: master1@reddy66.local / Master@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'authenticated', 'authenticated',
  'master1@reddy66.local',
  crypt('Master@1234', gen_salt('bf')),
  now(),
  '{"username":"master1","full_name":"Master One","phone":"9111100101"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- Link master1 under admin1 + give them 10,00,000 credit
UPDATE public.profiles
  SET role = 'master',
      parent_id = '99999999-9999-9999-9999-999999999999',
      credit_balance = 1000000.00,
      commission_pct = 15.00
  WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

-- ---- 2. Agent under master: agent1@reddy66.local / Agent@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'authenticated', 'authenticated',
  'agent1@reddy66.local',
  crypt('Agent@1234', gen_salt('bf')),
  now(),
  '{"username":"agent1","full_name":"Agent One","phone":"9111100201"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- Link agent1 under master1 + give them 2,00,000 credit
UPDATE public.profiles
  SET role = 'agent',
      parent_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      credit_balance = 200000.00,
      commission_pct = 20.00
  WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

-- ---- 3. Player under agent: player1@reddy66.local / Player@1234 ----
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'authenticated', 'authenticated',
  'player1@reddy66.local',
  crypt('Player@1234', gen_salt('bf')),
  now(),
  '{"username":"player1","full_name":"Player One","phone":"9111100301"}'::jsonb,
  now(), now(),
  '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- Link player1 under agent1 (no credit_balance for users — they use wallets.balance)
UPDATE public.profiles
  SET parent_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
  WHERE id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';

-- Give the player a starting wallet balance so they can bet right away
UPDATE public.wallets SET balance = 25000.00 WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';

-- Log the seed credit in the ledger (idempotent on reference_id)
INSERT INTO public.wallet_transactions (
  user_id, amount, type, reference_id, description, balance_before, balance_after
)
VALUES (
  'cccccccc-cccc-cccc-cccc-cccccccccccc', 25000.00, 'deposit', 'seed_player1_init',
  'Initial seed from agent1', 0, 25000.00
)
ON CONFLICT (reference_id) DO NOTHING;

-- ---- Also link existing alice/bob under agent1 so they show up in agent panel testing ----
UPDATE public.profiles
  SET parent_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
  WHERE id IN (
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444'
  );

-- ---- Verify setup ----
-- Run this to see the hierarchy:
-- SELECT p.username, p.role, p.credit_balance, parent.username as parent
-- FROM public.profiles p
-- LEFT JOIN public.profiles parent ON p.parent_id = parent.id
-- ORDER BY role, p.created_at;
