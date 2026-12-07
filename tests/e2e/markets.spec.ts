import { test, expect } from "@playwright/test";

test("live market watchlist and ticker fit small screens", async ({ page }) => {
  await page.route("**/api/markets", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        assets: ["HYPE", "USDC", "ETH", "BTC", "MONTRA"].map((symbol) => ({
          symbol,
          name: symbol,
          priceUsd: symbol === "MONTRA" ? 0.005 : 42,
          change24hPct: 1.25,
          source: symbol === "MONTRA" ? "Montra" : "CoinGecko",
        })),
        topMarkets: [
          {
            address: "0x063f7cc5339f92a5fd7baf3d22233044fda1f327",
            symbol: "MONTRA",
            name: "Montra",
            priceUsd: 0.005,
            change24hPct: 1.25,
          },
        ],
        updatedAt: new Date().toISOString(),
        sources: { coingecko: true, montra: true },
      }),
    }),
  );
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/app");
  await expect(
    page.getByRole("table").getByText("MONTRA", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Top Montra tokens, live market prices" }),
  ).toContainText("MONTRA");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
