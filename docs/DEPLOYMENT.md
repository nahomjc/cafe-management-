# Deployment

Manual go-live steps (not executed by CI). Environment variables are listed in `.env.example` and Section 16 of `cursor-build-prompt.md`.

## 1. Neon (free)

1. Create a project in the closest available region and database `barachiel`.
2. Copy the **pooled** connection string → `DATABASE_URL`.
3. Copy the **direct** connection string → `DATABASE_URL_DIRECT`.
4. Create a second branch or database for tests → `TEST_DATABASE_URL`.
5. From your machine: `pnpm db:migrate` (uses direct URL) then `pnpm db:seed:minimal` for production (or full `pnpm db:seed` for staging).

Supabase free Postgres works with the same Drizzle setup.

## 2. Object storage (Cloudflare R2)

1. Create two buckets (public + private) on the free tier.
2. Create an R2 API token scoped to those buckets.
3. Set `STORAGE_DRIVER=r2`, `S3_*` / account vars, `STORAGE_BUCKET_PUBLIC`, `STORAGE_BUCKET_PRIVATE`, and `STORAGE_PUBLIC_BASE_URL` (R2 public domain for the public bucket only).

Alternatively use Supabase Storage with two buckets and the Supabase storage driver if configured.

## 3. Vercel (Hobby)

1. Import the Git repo; framework **Next.js**; install with **pnpm**.
2. Set **all** production env vars from `.env.example` (Preview without secrets that touch production data).
3. Choose the function region closest to Neon.
4. Deploy and confirm `GET /https://<your-domain>/api/health`.
5. Read the Hobby plan terms in `README.md` (commercial use note).

## 4. Telegram

1. Create the bot with @BotFather; set name, description, and photo; keep group privacy default.
2. Set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_DRIVER=real` on Vercel; redeploy.
3. Run `pnpm telegram:setup -- --url https://<domain>` (sets webhook with `secret_token`, commands, Mini App menu button).
4. Add the bot to the staff group; owner sends `/bindgroup` (after linking Telegram on Staff).
5. Link riders via deep link from **Admin → Riders**; verify `getWebhookInfo` on **Notifications → Telegram**.

## 5. cron-job.org (free)

Create two jobs (header `Authorization: Bearer <CRON_SECRET>`, timeout 30 s):

| Job | URL | Schedule |
|-----|-----|----------|
| tick | `https://<domain>/api/cron/tick` | Every **1 minute**, restricted to opening hours in `Africa/Addis_Ababa` |
| daily | `https://<domain>/api/cron/daily` | Once daily at closing (e.g. 22:00) |

Test with `curl -H "Authorization: Bearer …"`; expect **401** without the header.

## 6. Rider onboarding

See `docs/OPERATIONS.md` for PWA install, Live Location, Traccar Client, payment proof photos, and owner daily routine.

## 7. Go-live checklist

- Replace EXAMPLE menu, prices, photos, zones, fees, cafe coordinates, hours, Telebirr/CBE display names.
- Change all seeded passwords; set real phones; configure the staff Telegram group.
- Place a test order end-to-end with fake money; confirm staff Telegram alerts.
- Take a manual database export.

## 8. Optional swaps

- **MapTiler** (or other tiles): change only `NEXT_PUBLIC_MAP_TILE_URL` and `NEXT_PUBLIC_MAP_TILE_ATTRIBUTION`.
- **EthioSMS**: set `SMS_PROVIDER=ethiosms` and credentials, then enable SMS in Settings.