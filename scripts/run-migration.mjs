// One-shot migration runner for Supabase Management API.
// Usage: PAT=sbp_xxx PROJECT=qkpyvebndyxbnemixrrd FILE=path/to.sql node scripts/run-migration.mjs

import { readFileSync } from 'node:fs';

const PAT = process.env.PAT;
const PROJECT = process.env.PROJECT;
const FILE = process.env.FILE;

if (!PAT || !PROJECT || !FILE) {
  console.error('Missing PAT, PROJECT, or FILE env var');
  process.exit(1);
}

const sql = readFileSync(FILE, 'utf-8');
console.log(`Loaded ${FILE} (${sql.length} chars)`);

async function runQuery(query) {
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT}/database/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${PAT}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    }
  );
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${res.status}: ${text}`);
  }
  return text;
}

// Try the whole file first
try {
  await runQuery(sql);
  console.log('Full migration applied in one shot.');
  process.exit(0);
} catch (err) {
  if (!err.message.includes('413')) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
  console.log('Payload too large — splitting into statements...');
}

// Split into statements, keeping $$ blocks intact
function splitStatements(input) {
  const stmts = [];
  let current = '';
  let inDollar = false;
  const lines = input.split('\n');
  for (const line of lines) {
    // Toggle dollar-quote state on $$ occurrences in this line
    const dollarMatches = (line.match(/\$\$/g) || []).length;
    for (let i = 0; i < dollarMatches; i++) inDollar = !inDollar;
    current += line + '\n';
    if (!inDollar && line.trim().endsWith(';')) {
      stmts.push(current);
      current = '';
    }
  }
  if (current.trim().length > 0) stmts.push(current);
  return stmts;
}

const statements = splitStatements(sql);
console.log(`Split into ${statements.length} statements`);

let ok = 0;
let fail = 0;
for (let i = 0; i < statements.length; i++) {
  const stmt = statements[i].trim();
  if (!stmt || stmt.startsWith('--')) {
    // pure comment block — skip
    continue;
  }
  try {
    await runQuery(stmt);
    ok++;
    console.log(`  [${i + 1}/${statements.length}] OK  (${stmt.slice(0, 60).replace(/\s+/g, ' ')}...)`);
  } catch (err) {
    fail++;
    console.log(`  [${i + 1}/${statements.length}] FAIL (${stmt.slice(0, 60).replace(/\s+/g, ' ')}...)`);
    console.log(`         ${err.message}`);
  }
}
console.log(`\nSummary: ${ok} OK, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
