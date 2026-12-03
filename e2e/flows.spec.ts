// One test per main flow, against the mock build (playwright.config.ts).

import { type Page, expect, test } from "@playwright/test";

async function connectAs(page: Page, account: string) {
  await page.getByText("Connect wallet").click();
  await page.getByRole("button", { name: new RegExp(`^${account}`) }).click();
}

async function nav(page: Page, name: string) {
  await page.getByRole("navigation").getByRole("link", { name }).click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
});

test("a farmer buys a cover and sees it in their policies", async ({ page }) => {
  await page.goto("/");
  await connectAs(page, "Farmer");
  await nav(page, "Covers");
  await expect(page.getByRole("heading", { name: "Machakos, Kenya" })).toBeVisible();
  await expect(page.getByText("Pays 50% of your cover if season rainfall is below 300 mm.").first()).toBeVisible();

  await page.getByRole("link", { name: "Choose this cover: Machakos, Kenya" }).click();
  await page.getByLabel("Amount to cover (USDC)").fill("100");
  await expect(page.getByTestId("premium")).toHaveText("5.00 USDC");
  await expect(page.getByText(/not from what happens on your own field/)).toBeVisible();
  await expect(page.getByText("Your USDC balance: 490.00 USDC")).toBeVisible();

  await page.getByRole("button", { name: "Buy cover for 5.00 USDC" }).click();
  await expect(page.getByText("Your cover is bought: policy 2.")).toBeVisible();
  await expect(page.getByText("Your USDC balance: 485.00 USDC")).toBeVisible();

  await page.getByRole("link", { name: "See my policies" }).click();
  await expect(page.getByTestId("policy-2-status")).toHaveText("The season starts on 1 Mar 2027.");
  await expect(page.getByRole("img", { name: /Rain gauge for policy 2/ })).toBeVisible();
});

test("a farmer is told before signing when the pool cannot back the cover", async ({ page }) => {
  await page.goto("/");
  await connectAs(page, "Farmer");
  await nav(page, "Covers");
  await page.getByRole("link", { name: "Choose this cover: Machakos, Kenya" }).click();
  await page.getByLabel("Amount to cover (USDC)").fill("5000");
  await expect(page.getByText("The pool cannot back this much cover right now. Try a smaller amount.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Buy cover/ })).toBeDisabled();
});

test("a liquidity provider deposits and withdraws", async ({ page }) => {
  await page.goto("/");
  await connectAs(page, "Liquidity provider");
  await nav(page, "Pool");
  await expect(page.getByTestId("total-assets")).toHaveText("2,010.00 USDC");
  await expect(page.getByTestId("reserved")).toHaveText("100.00 USDC");
  await expect(page.getByTestId("utilization")).toHaveText("4.97%");

  await page.getByLabel("Amount to deposit (USDC)").fill("1000");
  await page.getByRole("button", { name: "Deposit 1,000.00 USDC" }).click();
  await expect(page.getByText(/Deposited: you received 995\.0248756 shares\./)).toBeVisible();
  await expect(page.getByTestId("total-assets")).toHaveText("3,010.00 USDC");

  await page.getByRole("button", { name: "Withdraw all" }).click();
  await expect(page.getByText(/You can withdraw at most 2,910\.00 USDC now\./)).toBeVisible();

  await page.getByLabel("Amount to withdraw (USDC)").fill("500");
  await page.getByRole("button", { name: "Withdraw 500.00 USDC" }).click();
  await expect(page.getByText(/Withdrawn: 499\.99999\d* USDC sent to your wallet\./)).toBeVisible();
});

test("a farmer settles an ended season once its rainfall is final", async ({ page }) => {
  await page.goto("/");
  await connectAs(page, "Farmer");
  await nav(page, "My policies");
  await expect(page.getByTestId("policy-1-status")).toHaveText(
    "The season has ended. The oracles report its rainfall soon.",
  );

  await page.evaluate(() => window.__cropvaneMock?.finalize("KE_KITUI", 202602, 2100));
  await nav(page, "Pool");
  await nav(page, "My policies");
  await expect(page.getByText("Final season rainfall: 210 mm.")).toBeVisible();
  await expect(page.getByTestId("policy-1-status")).toHaveText(
    "Due to you: 100.00 USDC. It is paid when the policy is settled.",
  );

  await page.getByRole("button", { name: "Settle now" }).click();
  await expect(page.getByTestId("policy-1-status")).toHaveText("Settled: 100.00 USDC paid to your wallet.");
});

test("the admin creates a product; others see why they cannot", async ({ page }) => {
  await page.goto("/");
  await connectAs(page, "Farmer");
  await nav(page, "Admin");
  await expect(page.getByText(/Only the admin address can create products/)).toBeVisible();

  await page.getByRole("button", { name: "Disconnect" }).click();
  await connectAs(page, "Admin");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByText("Fix the highlighted fields first.")).toBeVisible();

  await page.getByLabel("Product id").fill("KE_MACHAK_SR2027");
  await page.getByLabel("Region id").fill("KE_MACHAK");
  await page.getByLabel("Period").fill("202702");
  await page.getByLabel("Season starts (UTC)").fill("2027-10-01");
  await page.getByLabel("Season ends (UTC)").fill("2027-12-31");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByText(/Product KE_MACHAK_SR2027 created\. Add "KE_MACHAK_SR2027" to config\/products\.json/)).toBeVisible();

  await expect(page.getByText("Active")).toHaveCount(1);
  await page.getByLabel("Oracle address (G…)").fill("GBGNWM2MBPNXSLAW4C23VJNX2ECAUJ6C3PGFQSUJUJDKEOU5WE7Y54KP");
  await page.getByRole("button", { name: "Add oracle" }).click();
  await expect(page.getByText("Active")).toHaveCount(2);
});
