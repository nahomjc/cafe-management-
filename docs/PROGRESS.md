# Progress

## Phase 0 — Foundations (mostly complete)

| Check | Status |
|---|---|
| `pnpm check` | pass |
| Design tokens + fonts (dark / amber) | pass |
| Base UI + `/dev/styleguide` | pass |
| Full Drizzle schema + migration | pass |
| `lib/env.ts`, logger, money, time | pass |
| Better Auth + staff `users` bridge | pass |
| RBAC matrix + unit tests | pass |
| `proxy.ts` guards `/admin/*` | pass |
| Storage (local/R2), SMS console, Telegram fake | pass |
| Rate-limit helper | pass |
| Seed (`pnpm db:seed`) | pass (run with dev server up for Better Auth sign-up) |
| i18n (`next-intl`, `messages/en.json`, `am.json`) | pass |
| Admin shell + role-filtered nav + login | pass |
| Neon target project `tiny-waterfall` | **blocked** until `neon login` (owner account) |

## Phase 1 — In progress (latest)

| Added recently | Notes |
|---|---|
| Admin dashboard `/admin` | Today sales, new orders, unverified count |
| Kitchen `/admin/kitchen` | 3-column board, Start/Ready |
| POS `/admin/pos` | Cash walk-in sales → `source=pos` |
| Payments `/admin/payments` | Verify/reject transfers + proof URLs |
| Stock reversal | On cancel/reject after accept |
| Customer menu options sheet | Single-select per option group |
| Track timeline + rating stars | Cancel while pending |
| RBAC on transitions | `roleMayTransition` enforced |

Still missing: closings, menu/inventory admin CRUD, Telegram staff bot, e2e, full payment upload on deliver, expenses, customers page, etc.

## Phase 1 — **Not complete** (spec §20 full checklist)

## Phase 3 — In progress (partners, reports, demo seed, docs)

| Area | Status |
|---|---|
| `partner_couriers_enabled` + checkout courier choice | **done** |
| Tier-2 dispatch escalation (`startTier2Offers` / cron `escalateDueOffers`) | **done** (e2e for partner path TBD) |
| `/admin/reports` tabs: busy-hours heatmap, profit-month, ratings, rider on-time % | **done** |
| Partner CRUD + payouts on `/admin/riders` | **done** |
| Menu `unstable_cache` + `revalidateTag('menu')` on toggle | **done** |
| `pnpm db:seed:demo` / `pnpm db:purge-demo` | **done** |
| `docs/DEPLOYMENT.md` + `docs/OPERATIONS.md` | **done** |
| Customer OTP + Web Push scaffolds (env flags off) | scaffold only |
| Settings caching, EXPLAIN perf pass, full Phase 3 acceptance e2e | not started |

Phases 1–2 remain incomplete per spec.

## Phase 2 — In progress (maps + rider proof + live tracking)

| Area | Status |
|---|---|
| Dispatch (offers, first-accept, pickup→`out_for_delivery`, deliver+proof) | partial |
| Rider PWA: offers, active, **GPS ping**, **transfer proof upload** | partial |
| **Leaflet** checkout pin map + customer track map + admin live maps | **added** |
| `GET /api/admin/deliveries/live` (8s poll) | added |
| Cron tick / Traccar / Telegram rider bot / rider earnings in closing | partial / not started |
| Full Phase 2 e2e (Pixel delivery path) | not started |

`pnpm check` — pass (Dec 2025).

## Phase 1 — In progress (detail)

| Area | Status |
|---|---|
| Customer routes (home, menu, cart, checkout, orders, more, track) | partial (map UI, options sheets, ratings UI still thin) |
| APIs: menu, settings, quote, checkout, track, cancel, rating | partial |
| Order service + state machine + tests | partial |
| Admin `/admin/orders` accept/reject | partial (no kitchen board, detail sheet, sound yet) |
| PWA manifest + minimal `public/sw.js` | partial (icons, full offline cache TBD) |
| Full seed §17, Playwright e2e, POS, payments proof, closings | not started |

`pnpm check` passes (lint, typecheck, test, build).

```bash
pnpm dev          # in one terminal
pnpm db:seed      # in another (for Better Auth sign-up API)
```