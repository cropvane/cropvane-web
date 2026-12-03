import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the mock build (NEXT_PUBLIC_CROPVANE_MOCK=1):
// the contracts' rules in memory, with test wallet accounts. Mock state lives
// in the page, so each test stays in one page load and moves by links.
const PORT = 3217;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${String(PORT)}`, trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${String(PORT)}`,
    url: `http://localhost:${String(PORT)}`,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_DIST_DIR: ".next-e2e",
      NEXT_PUBLIC_CROPVANE_MOCK: "1",
      NEXT_PUBLIC_STELLAR_NETWORK: "testnet",
      NEXT_PUBLIC_STELLAR_RPC_URL: "https://soroban-testnet.stellar.org",
      NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE: "Test SDF Network ; September 2015",
      NEXT_PUBLIC_POLICY_ID: "CBC4IS7EFMFIBRDNYMV4BFKQMP4P4NPXYQYL3PVQMALIF7VNCMXOQI7E",
      NEXT_PUBLIC_POOL_ID: "CBNITB33NZ3M7YLP5GB44IYEB76YZLCQDV33CEVXUT7AELAMNEVGX76N",
      NEXT_PUBLIC_INDEX_ID: "CCTUCYF6ABAMA7JDDLT44F6I27O6PQCKUXSQNDOZ4INUDK7TLZHFORRQ",
      NEXT_PUBLIC_USDC_ID: "CDR4YVA35GUPPNST5K2NDIL2GUHR273UTXOFABP4X4SRZCQTBO5NTN5Q",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
