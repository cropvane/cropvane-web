// The README's demo video: one walk through the app with captions, recorded
// by Playwright against the mock build (playwright.demo.config.ts). Run with
// `npm run demo`; scripts/make-demo-video.mjs turns the recording into
// docs/demo/cropvane-demo.mp4.

import { type Page, expect, test } from "@playwright/test";

const PAUSE_MS = 1800;

/** Shows a caption bar at the bottom of the page and holds it on screen. */
async function caption(page: Page, text: string, holdMs = 2600) {
  await page.evaluate((value) => {
    let bar = document.getElementById("demo-caption");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "demo-caption";
      Object.assign(bar.style, {
        position: "fixed",
        left: "50%",
        bottom: "28px",
        transform: "translateX(-50%)",
        maxWidth: "980px",
        padding: "14px 22px",
        borderRadius: "10px",
        background: "rgba(17, 24, 39, 0.92)",
        color: "#fff",
        font: "500 22px/1.4 system-ui, sans-serif",
        textAlign: "center",
        zIndex: "2147483647",
        pointerEvents: "none",
      });
      document.body.appendChild(bar);
    }
    bar.textContent = value;
  }, text);
  await page.waitForTimeout(holdMs);
}

async function connectAs(page: Page, account: string) {
  await page.getByText("Connect wallet").click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: new RegExp(`^${account}`) }).click();
}

async function nav(page: Page, name: string) {
  await page.getByRole("navigation").getByRole("link", { name }).click();
}

async function slowFill(page: Page, label: string, value: string) {
  const field = page.getByLabel(label);
  await field.fill("");
  await field.pressSequentially(value, { delay: 120 });
}

test("CropVane demo", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/");
  await caption(page, "CropVane: rainfall cover for smallholder farmers, paid in USDC on Stellar.", 3500);
  await caption(page, "No claim to file and no assessor: the payout follows the season's measured rainfall.", 3500);

  await nav(page, "Covers");
  await caption(page, "Each cover names a region, a season and plain-language triggers.", 3500);

  await connectAs(page, "Farmer");
  await caption(page, "A farmer connects a Stellar wallet (Freighter on testnet).");
  await page.getByRole("link", { name: "Choose this cover: Machakos, Kenya" }).click();
  await caption(page, "Machakos, Kenya: pays 50% of the cover if the long rains bring less than 300 mm.", 3500);
  await slowFill(page, "Amount to cover (USDC)", "100");
  await expect(page.getByTestId("premium")).toHaveText("5.00 USDC");
  await caption(page, "100 USDC of cover costs a 5 USDC premium, quoted before signing.", 3000);
  await page.getByText(/not from what happens on your own field/).scrollIntoViewIfNeeded();
  await caption(page, "The app says plainly that payouts follow the rainfall index, not the farmer's own field.", 3500);
  await page.getByRole("button", { name: "Buy cover for 5.00 USDC" }).click();
  await expect(page.getByText("Your cover is bought: policy 2.")).toBeVisible();
  await caption(page, "One signature: the premium goes to the pool and the pool reserves the full payout.", 3500);

  await page.getByRole("link", { name: "See my policies" }).click();
  await caption(page, "My policies: each cover with a rain gauge against its triggers.", 3500);

  await page.evaluate(() => window.__cropvaneMock?.finalize("KE_KITUI", 202602, 2100));
  await nav(page, "Pool");
  await nav(page, "My policies");
  await page.getByText("Final season rainfall: 210 mm.").scrollIntoViewIfNeeded();
  await caption(page, "Two independent oracles report Kitui's season: 210 mm, below the drought trigger.", 3800);
  await page.getByRole("button", { name: "Settle now" }).click();
  await expect(page.getByTestId("policy-1-status")).toHaveText("Settled: 100.00 USDC paid to your wallet.");
  await caption(page, "Anyone can settle; a keeper does it automatically. 100 USDC lands in the farmer's wallet.", 3800);

  await page.getByRole("button", { name: "Disconnect" }).click();
  await connectAs(page, "Liquidity provider");
  await nav(page, "Pool");
  await caption(page, "Liquidity providers fund the pool and earn the premiums.", 3000);
  await slowFill(page, "Amount to deposit (USDC)", "1000");
  await page.getByRole("button", { name: "Deposit 1,000.00 USDC" }).click();
  await expect(page.getByText(/Deposited: you received/)).toBeVisible();
  await caption(page, "Deposits mint pool shares. Reserved liquidity backs open policies and cannot be withdrawn.", 3800);

  await page.getByRole("button", { name: "Disconnect" }).click();
  await connectAs(page, "Admin");
  await nav(page, "Admin");
  await caption(page, "The admin creates products and manages the oracles.", 3000);
  await page.waitForTimeout(PAUSE_MS);

  await nav(page, "Covers");
  await caption(page, "Contracts, oracle adapter and web app are open source: github.com/cropvane", 4500);
});
