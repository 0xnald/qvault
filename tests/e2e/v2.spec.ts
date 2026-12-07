import { test, expect } from "@playwright/test";

test("Quantum Lab verifies disposable keys and rejects wallet-only authorization", async ({
  page,
}) => {
  await page.goto("/app/lab");
  await page.getByRole("button", { name: "Run local verification" }).click();
  await expect(page.getByText("ML-DSA VERIFICATION: FAIL")).toBeVisible();
  await expect(page.getByText("Yes", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Separate QVault key/ }).click();
  await page.getByRole("button", { name: "Run local verification" }).click();
  await expect(page.getByText("ML-DSA VERIFICATION: PASS")).toBeVisible();
  await expect(page.getByText(/bytes/).first()).toBeVisible();
  await page
    .getByRole("checkbox", { name: "Change the amount after signing" })
    .check();
  await page.getByRole("button", { name: "Run local verification" }).click();
  await expect(page.getByText("ML-DSA VERIFICATION: FAIL")).toBeVisible();
});

test("navigation stays visible without horizontal page overflow", async ({
  page,
}) => {
  for (const width of [1440, 1280, 768, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect
      .poll(() =>
        page
          .locator(".marketing-header")
          .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("/app");
    await page.evaluate(() => window.scrollTo(0, 900));
    if (width <= 760) {
      await expect
        .poll(() =>
          page
            .locator(".sidebar")
            .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
        )
        .toBe(0);
      const positions = await page.evaluate(() => ({
        navBottom: document.querySelector(".sidebar")!.getBoundingClientRect()
          .bottom,
        headerTop: document
          .querySelector(".app-header")!
          .getBoundingClientRect().top,
      }));
      expect(positions.headerTop).toBeGreaterThanOrEqual(
        positions.navBottom - 1,
      );
    } else {
      await expect
        .poll(() =>
          page
            .locator(".app-header")
            .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
        )
        .toBe(0);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
