/**
 * Formatting and parsing for amounts, rainfall and percentages.
 *
 * Amounts are always `bigint` in the asset's smallest unit (7 decimals for
 * Stellar assets) and never pass through floating point. See docs/SCREENS.md
 * ("Shared behaviour").
 */

export const STELLAR_DECIMALS = 7;

const groupThousands = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * Formats an amount in smallest units, e.g. `125000000n` -> `"12.50 USDC"`.
 * Shows at least two decimals and drops trailing zeros beyond them.
 */
export function formatAmount(amount: bigint, code?: string, decimals: number = STELLAR_DECIMALS): string {
  const negative = amount < 0n;
  const abs = negative ? -amount : amount;
  const scale = 10n ** BigInt(decimals);
  const whole = groupThousands((abs / scale).toString());
  let fraction = (abs % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
  if (fraction.length < 2) fraction = fraction.padEnd(Math.min(2, decimals), "0");
  const number = `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
  return code ? `${number} ${code}` : number;
}

/**
 * Parses what a person typed into smallest units: `"12.5"` -> `125000000n`.
 * Accepts digits with at most one decimal point and at most `decimals`
 * fraction digits. Returns `null` for anything else, including negatives.
 */
export function parseAmount(input: string, decimals: number = STELLAR_DECIMALS): bigint | null {
  const text = input.trim();
  const match = /^(\d+)(?:\.(\d*))?$/.exec(text) ?? /^()\.(\d+)$/.exec(text);
  if (!match) return null;
  const whole = match[1] || "0";
  const fraction = match[2] ?? "";
  if (fraction.length > decimals) return null;
  return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, "0") || "0");
}

/** Rainfall from the contract's tenths of a millimetre: `3125` -> `"312.5 mm"`. */
export function formatRainfall(mmX10: number): string {
  if (!Number.isInteger(mmX10) || mmX10 < 0) throw new RangeError(`invalid rainfall ${String(mmX10)}`);
  const whole = Math.floor(mmX10 / 10);
  const tenth = mmX10 % 10;
  return `${groupThousands(String(whole))}${tenth ? `.${String(tenth)}` : ""} mm`;
}

/** Basis points as a percentage: `5000` -> `"50%"`, `250` -> `"2.5%"`. */
export function formatBps(bps: number): string {
  if (!Number.isInteger(bps) || bps < 0 || bps > 10_000) throw new RangeError(`invalid basis points ${String(bps)}`);
  const whole = Math.floor(bps / 100);
  const rest = String(bps % 100).padStart(2, "0").replace(/0+$/, "");
  return `${String(whole)}${rest ? `.${rest}` : ""}%`;
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** A Unix time in seconds as a UTC date: `1803859200` -> `"1 Mar 2027"`. */
export function formatDate(unixSecs: number): string {
  return DATE.format(new Date(unixSecs * 1000));
}
