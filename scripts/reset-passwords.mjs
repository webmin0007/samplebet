// Reset passwords for the hierarchy test accounts via Supabase Admin API
// so they use Supabase's native password hashing (not pgcrypto bcrypt).

const SUPABASE_URL = 'https://qkpyvebndyxbnemixrrd.supabase.co';
const SERVICE_ROLE = process.env.SERVICE_ROLE;

if (!SERVICE_ROLE) {
  console.error('Missing SERVICE_ROLE env var');
  process.exit(1);
}

const ACCOUNTS = [
  { id: '99999999-9999-9999-9999-999999999999', email: 'admin1@reddy66.local', password: 'Admin@1234' },
  { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', email: 'master1@reddy66.local', password: 'Master@1234' },
  { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', email: 'agent1@reddy66.local', password: 'Agent@1234' },
  { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', email: 'player1@reddy66.local', password: 'Player@1234' },
];

for (const a of ACCOUNTS) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${a.id}`, {
    method: 'PUT',
    headers: {
      apikey: SERVICE_ROLE,
      Authorization: `Bearer ${SERVICE_ROLE}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password: a.password, email_confirm: true }),
  });
  const text = await res.text();
  if (res.ok) {
    console.log(`  OK  ${a.email}`);
  } else {
    console.log(`  FAIL ${a.email}: ${res.status} ${text}`);
  }
}
