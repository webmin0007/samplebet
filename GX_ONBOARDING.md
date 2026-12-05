# GX Casino Onboarding — What to send the vendor

GX's casino API cannot be used until they create your merchant account and issue your
boarding kit. Their onboarding message asks you for three things. This doc is the
exact message to send back, with items 1-3 filled in.

Spec reference: PDF sections 2 (signing), 6 (wallet callbacks), 10 (activation).

---

## Message to send GX

> Hi — ready for Rudra777 to be boarded. Here are the three items you asked for:
>
> **1. Wallet URL**
> `https://<your-production-domain>/api/casino/gx`
>
> The six callback paths under this base URL are:
> - `POST /api/casino/gx/GetBalance`
> - `POST /api/casino/gx/PlaceBet`
> - `POST /api/casino/gx/SettleBet`
> - `POST /api/casino/gx/Refund`
> - `GET  /api/casino/gx/GetKey` (unsigned)
> - `POST /api/casino/gx/KeyAuth`
>
> **2. Server IPs we will call you from**
> `<ip1>, <ip2>, ...`
>
> (Every static egress IP of our production servers, both IPv4 and IPv6. Include NAT gateway IPs.)
>
> **3. Ed25519 public key**
> ```
> KeyId:      4952fb71-8ea3-4a19-96f4-27f47b6dca07
> Algorithm:  Ed25519
> PublicKey:  -JmOrv-eEbmuo4M2frrz6i26a9DBZ8LvrGgr7O9VXhU
> Fingerprint: SHA256:VsKaZS8jBFZ0InarZ8ZDANEQJUgkAKFQS1n+/EP4oTo
> ```
>
> Please also allow-list our wallet URL for your egress IPs (208.77.246.240/241/242).
> We're ready to receive the boarding kit.

---

## What to fill in before sending

### `<your-production-domain>`
The HTTPS hostname Vercel (or wherever you deploy Next.js) serves. Not localhost.
Example: `https://rudra777.com` → wallet URL becomes `https://rudra777.com/api/casino/gx`.

### `<ip1>, <ip2>, ...`
The IPs *your* servers will use to call GX's API. If you're on Vercel, these are
Vercel's egress IPs — ask GX if they accept a CIDR range, or get dedicated egress
IPs (Vercel Pro+ via a proxy). On a VPS, it's the static IP of each box.

**These are different from the IPs GX calls you from.** GX already told you theirs:
`208.77.246.240`, `208.77.246.241`, `208.77.246.242`. Allow-list those on your
firewall / reverse proxy for the `/api/casino/gx/*` paths.

---

## After GX sends the boarding kit

They'll reply with a kit containing fields matching PDF section 1.3. Add these to
`.env.local` (and the same to Vercel's env vars):

```
GX_MERCHANT_CODE=<from kit: merchant.merchantCode>
GX_TRUSTED_PUBLIC_KEYS=<from kit: keys.ours>
```

`GX_TRUSTED_PUBLIC_KEYS` format (comma-separated):
```
<keyId1>:<base64urlPubKey1>:ACTIVE,<keyId2>:<base64urlPubKey2>:GRACE
```

Compare the fingerprint of each GX key you add against the one shown in their back
office — out of band (phone, different channel). Spec section 2.8: *"Never trust
a key id because a request names it."*

Then run their onboarding checklist in order (PDF section 10, steps 6-9):

1. **Ping** — signed with our key, from an allow-listed IP, with `SentAt`. Check that
   `ClockSkewMs` is well inside `MaxSkewMs` (30000).
2. **Wallet probe** — ask GX to run it. They call our `GetBalance` for
   `PlayerId=gx_probe_nobody`. Our handler returns code 504, which is a valid probe-pass.
3. **Activation** — GX flips your account from `ONBOARDING` to `ACTIVE`.
4. **End-to-end tests in the sandbox account** (not production) — the 10 scenarios
   in checklist step 9.
5. **Go live** — the live account has its own kit, merchant code, and keys. Repeat
   steps 1-4 for it in a separate `.env.local.production` or Vercel environment.

---

## Secrets inventory

Nothing in this file is a secret. The things that ARE secret:

| Where it lives | What |
|---|---|
| `.env.local` — `GX_WALLET_PRIVATE_SEED` | The 32-byte Ed25519 seed. Base64url, 43 chars. **Never commit, never log, rotate if leaked.** |
| `.env.local` — `SPORTS_FEED_API_KEY` | FancyOdds live API key. IP-whitelisted, but still a secret. |
| `.env.local` — `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin key. |

`.env.local` is in `.gitignore` already. Make sure the same 3 secrets exist in your
Vercel project (marked "Sensitive"), not just locally — the local file never ships.

---

## What's wired up vs. what still needs work

**Done (works now, waiting on boarding kit to light up):**
- Ed25519 signature verification (spec 2.3-2.7) including the 7-line canonical
  string, nonce replay store, body-hash check, ±30s skew.
- All 6 wallet callbacks (`GetBalance`, `PlaceBet`, `SettleBet`, `Refund`, `GetKey`, `KeyAuth`).
- Idempotency via the existing `process_wallet_debit/credit/rollback` RPCs keyed on
  GX's `TransactionId`.
- INR / minor-unit handling (spec 4.1).
- Our `GetKey` publishes the public key above derived from the seed at runtime.

**Deferred until activation:**
- `KeyAuth` for GX rotations: today it answers 800 for unknown keys. Once you have
  the kit, add `GX_API_BASE_URL` and extend `KeyAuth/route.ts` to fetch GX's
  `GetKey` and auto-trust verified rotations. The TODO lines are marked.
- Fun-mode play balance tracking (spec 5.4) — GX handles the play money on their
  side, so we never see fun bets. Nothing to build.
- Reports (spec 5.9) are endpoints *you* call *them* — not callbacks. Add when
  needed for reconciliation UI.

**Not sent by GX today, stubbed as unsupported:**
- `TransactionType: Cancel` / `CancelSettlement` / `CancelCommission` in Refund.
  Handler answers 612 for these. Spec 6.4 says they're reserved.
