// docs/standards/07-performance-checklist.md: under 200 KB of JavaScript,
// compressed, per route on first load. Fetches each route from a running
// production server, collects its <script src> files and sums their gzip
// sizes. Chunks loaded later (the Stellar SDK after first render, the wallet
// kit when someone connects) are not counted, by design.
//
// Usage: node scripts/check-js-budget.mjs [baseUrl]   (default http://localhost:3000)

import { gzipSync } from "node:zlib";

const BASE = process.argv[2] ?? "http://localhost:3000";
const BUDGET_KB = 200;
const ROUTES = ["/", "/products", "/products/KE_MACHAK_LR2027", "/policies", "/pool", "/admin"];

const sizes = new Map();
async function gzipped(src) {
  if (!sizes.has(src)) {
    const response = await fetch(new URL(src, BASE));
    if (!response.ok) throw new Error(`${src}: HTTP ${response.status}`);
    sizes.set(src, gzipSync(Buffer.from(await response.arrayBuffer()), { level: 9 }).length);
  }
  return sizes.get(src);
}

let over = false;
for (const route of ROUTES) {
  const html = await (await fetch(new URL(route, BASE))).text();
  const scripts = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]))];
  let total = 0;
  for (const src of scripts) total += await gzipped(src);
  const kb = total / 1024;
  over ||= kb >= BUDGET_KB;
  console.log(`${kb < BUDGET_KB ? "ok  " : "OVER"} ${route.padEnd(28)} ${kb.toFixed(1).padStart(6)} KB gzip in ${scripts.length} scripts`);
}
if (over) {
  console.error(`\nA route sends ${BUDGET_KB} KB or more of JavaScript on first load.`);
  process.exit(1);
}
