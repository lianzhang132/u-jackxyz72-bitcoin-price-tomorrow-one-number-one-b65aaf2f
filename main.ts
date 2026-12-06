// Bitcoin Price Tomorrow: One Number, One Reason
// Writes a single exact BTC price call plus one sentence of reasoning to
// /output/entry.txt. Gate: 1-280 UTF-8 characters, one exact price, no range.
//
// The call (basis, checked 2026-12-06 ~09:15 Beijing):
//   - Spot BTC ~$43,100 after a sharp sell-off (Dec 4-5 flush to ~$42,000).
//   - The flush cleared leveraged longs and left the tape oversold.
//   - Weekend dip-buyers plus short-covering should lift the Binance
//     BTC/USDT daily close (00:00 UTC, 2026-12-07) back toward $44,200.

import { mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = "/output";
const OUT_FILE = join(OUT_DIR, "entry.txt");
const GATE_MAX = 280;

// One exact price, one sentence of reasoning, nothing else.
const PRICE = 44200;
const ENTRY =
  "Bitcoin closes tomorrow at $44,200 \u2014 the flush to the week's low cleared " +
  "leveraged longs and left the tape oversold, so weekend dip-buyers and " +
  "short-covering should lift the Binance daily close back toward that level.";

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main() {
  // Gate: length, single line, exactly one dollar price in the text.
  const chars = [...ENTRY].length;
  if (chars < 1 || chars > GATE_MAX) {
    fail(`entry is ${chars} characters, gate is 1-${GATE_MAX}`);
  }
  if (ENTRY.includes("\n")) fail("entry must be a single line");
  if (ENTRY.trim().length === 0) fail("entry is only whitespace");
  const prices = ENTRY.match(/\$\d[\d,]*/g) ?? [];
  if (prices.length !== 1) {
    fail(`entry must name exactly one price, found ${prices.length}`);
  }
  if (!prices[0].includes(String(PRICE).slice(0, 2))) {
    fail(`entry price ${prices[0]} does not match the call $${PRICE}`);
  }

  // Prepare /output: create it if missing, clear files inside it,
  // never delete the directory itself.
  mkdirSync(OUT_DIR, { recursive: true });
  for (const name of readdirSync(OUT_DIR)) {
    rmSync(join(OUT_DIR, name), { recursive: true, force: true });
  }

  writeFileSync(OUT_FILE, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
  const back = readFileSync(OUT_FILE, "utf8");
  if (back !== ENTRY + "\n") fail("round-trip check failed");
  console.log(`wrote ${OUT_FILE} (${chars} chars, price $${PRICE})`);
}

main();
