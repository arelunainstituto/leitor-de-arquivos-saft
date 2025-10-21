import { test, expect } from "@playwright/test";

// Ensure queries run with MSW gating in dev
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    window.__MSW_READY = true;
  });
});

test("Payments draft → approve reflects in transactions", async ({ page }) => {
  // Capture console logs for debugging
  page.on("console", (msg) => {
    // eslint-disable-next-line no-console
    console.log(`[console:${msg.type()}]`, msg.text());
  });

  // Network stubs to avoid flakiness when MSW worker isn't ready in browser
  await page.route("https://api.revolut.com/business/payments/draft", async (route) => {
    const req = route.request();
    const body = JSON.parse(req.postData() || "{}");
    const json = {
      id: "pay_e2e_draft_1",
      request_id: body?.request_id ?? null,
      amount: Number(body?.amount ?? 50),
      currency: body?.currency ?? "EUR",
      source_account_id: body?.source_account_id ?? "acc_001",
      target_account_id: body?.target_account_id ?? null,
      counterparty_id: body?.counterparty_id ?? null,
      reference: body?.reference ?? "Teste",
      state: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(json) });
  });
  await page.route(/https:\/\/api\.revolut\.com\/business\/payments\/.+\/approve/, async (route) => {
    const url = route.request().url();
    const id = url.split("/").slice(-2, -1)[0] || "pay_e2e_draft_1";
    const json = {
      id,
      request_id: null,
      amount: 50,
      currency: "EUR",
      source_account_id: "acc_001",
      target_account_id: null,
      counterparty_id: null,
      reference: "Pagamento aprovado",
      state: "approved",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(json) });
  });
  await page.route("https://api.revolut.com/business/transactions", async (route) => {
    // Support both GET and POST to transactions
    if (route.request().method() === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "tx_e2e_initial",
              created_at: new Date().toISOString(),
              completed_at: null,
              type: "transfer_out",
              state: "pending",
              amount: -10,
              currency: "EUR",
              description: "Initial",
              merchant: { name: null },
              account_id: "acc_001",
            },
          ],
          next_cursor: null,
        }),
      });
    } else {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) });
    }
  });

  await page.goto("/revolut");

  // Ensure the Payments section is rendered
  await expect(page.getByRole("heading", { name: /Pagamentos \/ Drafts \/ Aprovação/i })).toBeVisible();

  // Fill payment form
  await page.locator('input[name="amount"]').fill("50");
  await page.locator('input[name="currency"]').fill("EUR");
  await page.locator('input[name="source_account_id"]').fill("acc_001");
  await page.locator('input[name="target_account_id"]').fill("acc_002");
  await page.locator('input[name="reference"]').fill("Teste");

  // Submit as draft and wait for network
  await Promise.all([
    page.waitForResponse((r) => r.url().includes("/payments/draft") && r.status() === 201),
    page.getByRole("button", { name: /Guardar como Draft/i }).click(),
  ]);

  // Draft appears
  await expect(page.getByText(/Draft criado/)).toBeVisible();
  await expect(page.getByText(/Estado: draft/)).toBeVisible();

  // Approve and wait for network
  await Promise.all([
    page.waitForResponse((r) => /\/payments\/.+\/approve/.test(r.url()) && r.status() === 200),
    page.getByRole("button", { name: /Aprovar/i }).click(),
  ]);

  // Transactions table should include an optimistic entry for the approved payment
  await expect(page.getByRole("cell", { name: "Pagamento aprovado" })).toBeVisible();
});