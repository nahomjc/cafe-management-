import { test, expect } from "@playwright/test";
import { findMenuItemId } from "./helpers";

const WEBHOOK_SECRET =
  process.env.TELEGRAM_WEBHOOK_SECRET ??
  "e2e-webhook-secret-32-characters-min";

test("Telegram callback accepts pending order", async ({ request }) => {
  const menuItemId = await findMenuItemId(request, "Cappuccino");
  const listRes = await request.post("/api/checkout", {
    data: {
      type: "takeaway",
      customerName: "TG3",
      customerPhone: "+251900000097",
      paymentIntent: "cash",
      lines: [{ menuItemId, quantity: 1, optionIds: [] }],
    },
  });
  const checkoutBody = (await listRes.json()) as {
    data: { orderNumber: number; token: string };
  };
  const { token, orderNumber } = checkoutBody.data;

  const track = await request.get(`/api/track/${token}`);
  expect(track.ok()).toBeTruthy();
  const trackBody = (await track.json()) as {
    data: { id: string };
  };
  const orderId = trackBody.data.id;

  const updateId = Math.floor(Date.now() / 1000);
  const webhook = await request.post("/api/telegram/webhook", {
    headers: {
      "x-telegram-bot-api-secret-token": WEBHOOK_SECRET,
      "Content-Type": "application/json",
    },
    data: {
      update_id: updateId,
      callback_query: {
        id: "1",
        from: { id: 900000002, is_bot: false, first_name: "Cashier" },
        message: { message_id: 1, chat: { id: -1000000000999, type: "group" } },
        data: `s:acc:${orderId}`,
      },
    },
  });
  expect(webhook.ok()).toBeTruthy();

  const trackAfter = await request.get(`/api/track/${token}`);
  const after = (await trackAfter.json()) as {
    data: { status: string };
  };
  expect(after.data.status).toBe("accepted");
  expect(orderNumber).toBeGreaterThan(0);
});