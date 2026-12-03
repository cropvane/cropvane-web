// Turns the Playwright recording from `npm run demo` into an MP4 for the
// README: docs/demo/cropvane-demo.mp4. Needs ffmpeg on PATH.
//
// Usage: node scripts/make-demo-video.mjs

import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function findVideo(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      const found = findVideo(path);
      if (found) return found;
    } else if (entry.endsWith(".webm")) {
      return path;
    }
  }
  return null;
}

const input = findVideo("demo-output");
if (!input) {
  console.error("No recording in demo-output/. Run `npm run demo` first.");
  process.exit(1);
}
mkdirSync("docs/demo", { recursive: true });
const output = "docs/demo/cropvane-demo.mp4";
execFileSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", input, "-c:v", "libx264", "-preset", "slow", "-crf", "28",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", output],
  { stdio: "inherit" },
);
console.log(`wrote ${output} (${(statSync(output).size / 1024 / 1024).toFixed(1)} MB) from ${input}`);
