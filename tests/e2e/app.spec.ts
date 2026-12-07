import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("public pages show current vault status without waitlist copy", async ({
  page,
}) => {
  for (const path of ["/", "/docs", "/app", "/app/security", "/app/activity"]) {
    await page.goto(path);
    await expect(page.locator('a[href*="github.com"]')).toHaveCount(0);
  }
  await page.goto("/app/security");
  await expect(page.getByText("Vault contract address")).toBeVisible();
  await expect(page.getByText("No vault for this wallet")).toBeVisible();
  await page.goto("/docs");
  await expect(page.getByRole("heading", { name: "Deposit" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Withdraw" })).toBeVisible();
});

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
  await expect(page.locator(".balance-value")).toContainText("$0.00");
  if (await page.getByRole("button", { name: "Deposit", exact: true }).count()) {
    await page.getByRole("button", { name: "Deposit", exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText(
      "Deposit is unavailable in this app configuration.",
    );
    await expect(page.getByRole("textbox", { name: "Email address" })).toHaveCount(0);
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).last().click();
    await expect(page.getByRole("dialog")).toBeHidden();
  } else {
    await expect(page.getByText("Connect a wallet to access your vault.")).toBeVisible();
  }
  for (const [name, title] of [
    ["Vaults", "My vault"],
    ["Security", "Security, in plain sight."],
    ["Activity", "Activity"],
    ["Settings", "Make yourself at home."],
  ]) {
    await page
      .getByRole("navigation", { name: "App navigation" })
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page).toHaveURL(
      name === "Vaults"
        ? /\/app\/vault$/
        : new RegExp(`/app/${name.toLowerCase()}$`),
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByLabel("Theme", { exact: true }).selectOption("light");
  await expect(page.locator("html")).toHaveClass(/theme-light/);
  await expect
    .poll(() =>
      page
        .getByRole("button", { name: "Connect wallet" })
        .evaluate((button) => getComputedStyle(button).backgroundColor),
    )
    .toBe("rgb(227, 238, 241)");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("deposit and withdrawal show an honest disabled state without a waitlist", async ({
  page,
}) => {
  await page.goto("/app");
  if (!(await page.getByRole("button", { name: "Deposit", exact: true }).count())) {
    await expect(page.getByText("Connect a wallet to access your vault.")).toBeVisible();
    return;
  }
  for (const action of ["Deposit", "Withdraw"] as const) {
    await page.getByRole("button", { name: action, exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText(
      `${action} is not enabled`,
    );
    await expect(
      page.getByRole("textbox", { name: "Email address" }),
    ).toHaveCount(0);
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close" })
      .last()
      .click();
  }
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
