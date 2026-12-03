import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Records the README demo (demo/demo.spec.ts) against the same mock build as
// the end-to-end tests, at 1280×720 with video on.
export default defineConfig({
  ...base,
  testDir: "demo",
  outputDir: "demo-output",
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  projects: [
    {
      name: "demo",
      use: {
        browserName: "chromium",
        viewport: { width: 1280, height: 720 },
        video: { mode: "on", size: { width: 1280, height: 720 } },
        launchOptions: { slowMo: 150 },
      },
    },
  ],
});
