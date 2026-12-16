# Decisions

- **Auth:** Self-managed **Better Auth** on the Next.js app (per owner request), backed by Lakebase Postgres via Drizzle — not Auth.js/NextAuth from the original spec, and not Neon Managed Auth.
- **Storage:** **Cloudflare R2** via the `StorageDriver` interface (`STORAGE_DRIVER=r2`); legacy `.env` keys (`ACCOUNT_ID`, `ACCESS_KEY_ID`, etc.) are mapped in `src/lib/env.ts`.
- **Neon:** Target project `tiny-waterfall-18651416` / org `org-wandering-tooth-51206023` / branch `production` — CLI init failed until the owning Neon account signs in (`neon login`). `neon.ts` enables Postgres only. Until then, dev uses another Neon project on the logged-in CLI account (see `.env` `DATABASE_URL`); switch back with `neon deploy` after `init` on the Barachiel project.
- **UI reference images:** Not present in repo yet; build from written specs in `cursor-build-prompt.md` until Nahom adds `docs/ui-reference.jpg` and `docs/ui-reference-customer-delivery.jpg`.