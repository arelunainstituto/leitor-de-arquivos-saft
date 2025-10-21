import { test, expect } from "@playwright/test";

// We rely on existing dev server started outside the test (reuseExistingServer: true)
// In case MSW worker hasn't started yet, force queries to enable and stub the network via Playwright.

test("Revolut Exchange displays rate and conversion", async ({ page }) => {
  await page.addInitScript(() => {
    // Let the app know it's safe to run queries in dev
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    window.__MSW_READY = true;
  });

  await page.route("https://api.revolut.com/business/rates/*", async (route) => {
    const url = new URL(route.request().url());
    const pair = url.pathname.split("/").pop() ?? "EUR-USD";
    return route.fulfill({
      status: 200,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pair, rate: pair === "EUR-USD" ? 1.08 : 0, timestamp: new Date().toISOString() }),
    });
  });

  await page.goto("/dashboard/revolut/exchange");

  // Fill pair with hyphen to match mock handler
  await page.fill("#pair", "EUR-USD");
  await page.fill("#amount", "100");

  // Wait for rate to appear
  await expect(page.getByText(/Taxa atual:/)).toBeVisible();
  await expect(page.getByText("Taxa atual: 1.08")).toBeVisible();

  // Verify conversion output
  await expect(page.getByText(/Conversão:/)).toBeVisible();
  await expect(page.getByText("Conversão: 108.0000")).toBeVisible();
});