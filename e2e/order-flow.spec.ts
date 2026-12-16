import { test, expect } from "@playwright/test";
import { findMenuItemId, loginStaff } from "./helpers";

test.describe("Order → accept → kitchen → complete", () => {
  test("takeaway cash order through staff", async ({ page, request }) => {
    const menuItemId = await findMenuItemId(request, "Cappuccino");
    const checkout = await request.post("/api/checkout", {
      data: {
        type: "takeaway",
        customerName: "E2E Customer",
        customerPhone: "+251900000099",
        paymentIntent: "cash",
        lines: [{ menuItemId, quantity: 1, optionIds: [] }],
      },
      headers: { "Content-Type": "application/json" },
    });
    expect(checkout.ok()).toBeTruthy();
    const body = (await checkout.json()) as {
      data: { orderNumber: number };
    };
    const orderNumber = body.data.orderNumber;

    await loginStaff(page, "cashier1");
    await page.goto("/admin/orders");
    await expect(page.getByText(`#${orderNumber}`)).toBeVisible();
    await page.getByTestId("order-accept").first().click();
    await expect(page.getByText("accepted")).toBeVisible({ timeout: 10_000 });

    await loginStaff(page, "kitchen1");
    await page.goto("/admin/kitchen");
    await page.getByTestId(`kitchen-start-${orderNumber}`).click();
    await page.getByTestId(`kitchen-ready-${orderNumber}`).click();

    await loginStaff(page, "cashier1");
    await page.goto("/admin/orders");
    await page.getByTestId("advance-completed").first().click();
    await expect(page.getByText("completed")).toBeVisible({ timeout: 10_000 });
  });
});