import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("landing, navigation, custody gates and accessibility", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Beyond the",
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "Open QVault", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "at a glance",
  );
  await page.getByRole("button", { name: "Deposit", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("not available yet");
  await page.getByRole("button", { name: "Got it" }).click();
  for (const [name, title] of [
    ["My vault", "My vault"],
    ["Security", "Security, in plain sight."],
    ["Activity", "Activity"],
    ["Settings", "Make yourself at home."],
  ]) {
    await page
      .getByRole("navigation", { name: "App navigation" })
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByLabel("Theme", { exact: true }).selectOption("light");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test("real local key export and restore survives refresh without persisting secrets", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Explore key setup" }).click();
  await page
    .getByRole("button", { name: "Try locally without a wallet" })
    .click();
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Generate local key", exact: true })
    .click();
  await page
    .getByLabel("Backup password", { exact: true })
    .fill("test-only passphrase of sufficient length");
  await page
    .getByLabel("Confirm password")
    .fill("test-only passphrase of sufficient length");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download encrypted backup" }).click();
  const download = await downloadEvent;
  const path = await download.path();
  expect(path).toBeTruthy();
  await page.reload();
  await page.getByRole("button", { name: "Explore key setup" }).click();
  await page
    .getByRole("button", { name: "Already have a backup? Restore it" })
    .click();
  await page.getByLabel("Encrypted backup file").setInputFiles(path!);
  await page
    .getByLabel("Backup password", { exact: true })
    .fill("test-only passphrase of sufficient length");
  await page.getByRole("button", { name: "Restore and test key" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Backup restored and signature verified locally.",
  );
  const storage = await page.evaluate(() => ({ ...localStorage }));
  expect(
    Object.keys(storage).filter((k) => /key|seed|backup|secret/i.test(k)),
  ).toEqual([]);
  await page.getByRole("button", { name: "Lock and clear key" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Your wallet. Your second key.",
  );
});
test("wallet connection shows actionable feedback without a provider", async ({
  page,
}) => {
  await page.goto("/app");
  await page
    .getByRole("button", { name: "Connect wallet", exact: true })
    .click();
  await page.getByRole("button", { name: "Injected", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Could not connect");
});
