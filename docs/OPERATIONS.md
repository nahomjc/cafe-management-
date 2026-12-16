# Operations

Day-to-day use for riders and owners.

## Riders

1. **PWA:** Open `/rider` on your phone → browser menu → **Add to Home Screen**.
2. **Telegram:** Use the one-time link from Admin → Riders to link your account; enable notifications.
3. **Live location:** When on a delivery, share **Live Location** in Telegram until the trip ends (updates customer tracking and the admin map).
4. **Traccar (optional):** Install Traccar Client; server URL from your admin; device identifier = your Traccar token; interval 10–15 s.
5. **Payment proof:** For Telebirr/CBE, photograph the customer’s confirmation screen before marking delivered.
6. **Offline:** Offers may expire; go **Available** again when back online; call the cafe if stuck.

## Owner daily routine

1. Open ordering in Settings if it was closed overnight.
2. Check low-stock alerts on Inventory.
3. Verify pending transfer payments on Payments.
4. Record rider **cash handovers** when riders return cash.
5. **Close the day** on Closings; review cash owed per rider.
6. Export CSV from Reports weekly for bookkeeping.

## Demo data

- `pnpm db:seed:demo` fills dashboards with **Demo Customer** orders (not for production).
- `pnpm db:purge-demo` removes that data.