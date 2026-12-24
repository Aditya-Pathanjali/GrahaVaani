# Putting Astromihira online

Three parts, each on a host with a free tier. Nothing runs on anyone's own PC, so both developers,
in any country, use the same accounts and data.

| Part | What it is | Suggested host |
|---|---|---|
| Database | Accounts, sessions, encrypted profiles (tables in `apps/web/db/migrations`) | [Neon](https://neon.tech) Postgres |
| Web | The Next.js site in `apps/web` | [Vercel](https://vercel.com) |
| Engine | The Python chart engine in `services/jyotish-engine` | [Render](https://render.com) or Railway (any host that runs Python) |

## 1. Database (Neon)

1. Create a Neon project. Pick the region nearest most users, e.g. **AWS Asia Pacific (Singapore)** for India.
2. Copy the **pooled** connection string (its host contains `-pooler`, and it ends in `?sslmode=require`).
3. Create the tables from any computer with the repo:
   ```
   cd apps/web
   DATABASE_URL="<the Neon string>" npm run db:migrate
   ```
   Run it again after every pull that adds a file to `db/migrations`; it applies only what is new.
4. Optional: Neon **branches** give each developer a private copy of the database for testing
   (put the branch's string in your own `apps/web/.env.local`), so no one needs Docker.

## 2. Engine (Render)

New *Web Service* from the GitHub repo:

- Root directory: `services/jyotish-engine`
- Build command: `pip install uv && uv sync --frozen`
- Start command: `uv run uvicorn jyotish.api.app:app --host 0.0.0.0 --port $PORT`

Environment variable on Render: `ENGINE_SIGNING_SECRET` = a long random value
(`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`). With it set, the engine
refuses any request not signed by the web app. Note the service URL for the next step.

## 3. Web (Vercel)

Import the repo, set the root directory to `apps/web`, and pick the function region next to the database
(Singapore `sin1` with the Neon choice above). Environment variables (*Settings → Environment Variables*):

| Variable | Value |
|---|---|
| `DATABASE_URL` | the Neon pooled string |
| `BIRTH_DATA_KEY` | a **new** key: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `ENGINE_URL` | the Render engine URL (origin only, no path) |
| `ENGINE_SIGNING_SECRET` | the **same** value as on Render |
| `APP_URL` | the site's address, e.g. `https://www.astromihira.com` |
| `LOGIN_WITH` | `username` (default, no email) until a domain is verified in Resend; then `email` |
| `MAIL_MODE` | `resend` |
| `RESEND_API_KEY` | from Resend → API Keys (starts with `re_`) |
| `MAIL_FROM` | e.g. `Astromihira <no-reply@mail.yourdomain.com>`, on the domain verified in Resend |

## 4. Email (Resend)

1. Create a free account at [resend.com](https://resend.com) (3,000 emails a month, 100 a day).
2. **Domains → Add domain**, e.g. `mail.yourdomain.com` (you need a domain you own). Add the DNS records
   Resend shows (SPF, DKIM, and the MX for bounces) at your domain registrar, then press *Verify*.
   Until a domain is verified, Resend's test sender `onboarding@resend.dev` delivers **only to the
   Resend account owner's own address**, which is why mails to other people do not arrive.
3. **API Keys → Create**, permission *Sending access*. Put it in Vercel as `RESEND_API_KEY`; set `MAIL_FROM`.
4. Test: sign up with your own address, open the confirmation mail, then try *Forgot password?*.
   If a mail does not come, the Vercel logs show a line starting with `[mail] not sent:` with Resend's reason.

## How the accounts are kept safe

- **Passwords:** stored only as scrypt hashes (`users.password_hash`); nobody can read a password back.
- **Sessions:** the browser holds a random token in an httpOnly cookie; the database stores only its SHA-256 hash.
- **Birth details:** encrypted with AES-256-GCM using `BIRTH_DATA_KEY` before they reach the database
  (`profiles.data`). Someone who copies the database without the key sees only scrambled text.
- **Keep `BIRTH_DATA_KEY` secret and backed up** (e.g. in a password manager). Only Vercel and the
  owner should have it. If it is lost, saved profiles cannot be decrypted; if it leaks, make a new one.
- **Never commit** `.env.local` or real connection strings; `.gitignore` already blocks `.env.*`.
- Give the collaborator access through Neon and Vercel team invites rather than sharing passwords.
- Neon keeps point-in-time restore for a short window on the free plan; take a `pg_dump` now and then.

## Already in place (decision D27)

- Signed web-to-engine requests, per-IP rate limits, the client IP from the host's own header
  (set `TRUSTED_IP_HEADER` if you put Cloudflare or another proxy in front), an automatic clean-up of
  expired sessions and old rate-limit rows, and security headers on every page.

## Still to do before a public launch

- A full Content-Security-Policy for scripts (needs per-request nonces).
