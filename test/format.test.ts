import { describe, expect, it } from "vitest";
import {
  formatAmount,
  formatBps,
  formatDate,
  formatRainfall,
  parseAmount,
  parseDate,
  parsePercent,
  parseRainfall,
} from "@/lib/format";

describe("formatAmount", () => {
  it("shows at least two decimals with the asset code", () => {
    expect(formatAmount(125_000_000n, "USDC")).toBe("12.50 USDC");
    expect(formatAmount(10_000_000n, "USDC")).toBe("1.00 USDC");
    expect(formatAmount(0n, "USDC")).toBe("0.00 USDC");
  });

  it("keeps every significant decimal and drops trailing zeros", () => {
    expect(formatAmount(1n)).toBe("0.0000001");
    expect(formatAmount(12_345_670n)).toBe("1.234567");
  });

  it("groups thousands and handles negatives", () => {
    expect(formatAmount(12_345_678_900_000_000n)).toBe("1,234,567,890.00");
    expect(formatAmount(-25_000_000n, "USDC")).toBe("-2.50 USDC");
  });

  it("stays exact beyond the range of floating point", () => {
    // The largest i128, the contract's amount type.
    expect(formatAmount(170_141_183_460_469_231_731_687_303_715_884_105_727n)).toBe(
      "17,014,118,346,046,923,173,168,730,371,588.4105727",
    );
  });
});

describe("parseAmount", () => {
  it("parses whole and fractional input into smallest units", () => {
    expect(parseAmount("12")).toBe(120_000_000n);
    expect(parseAmount("12.5")).toBe(125_000_000n);
    expect(parseAmount(" 0.0000001 ")).toBe(1n);
    expect(parseAmount(".5")).toBe(5_000_000n);
    expect(parseAmount("3.")).toBe(30_000_000n);
  });

  it("round-trips with formatAmount", () => {
    expect(parseAmount(formatAmount(987_654_321n))).toBe(987_654_321n);
  });

  it("rejects anything that is not a plain positive decimal", () => {
    for (const input of ["", " ", "-1", "1e3", "1,000", "1.2.3", "abc", ".", "0.00000001"]) {
      expect(parseAmount(input), input).toBeNull();
    }
  });
});

describe("formatRainfall", () => {
  it("converts tenths of a millimetre", () => {
    expect(formatRainfall(3000)).toBe("300 mm");
    expect(formatRainfall(3125)).toBe("312.5 mm");
    expect(formatRainfall(0)).toBe("0 mm");
    expect(formatRainfall(12_345)).toBe("1,234.5 mm");
  });

  it("rejects negative or fractional input", () => {
    expect(() => formatRainfall(-1)).toThrow(RangeError);
    expect(() => formatRainfall(1.5)).toThrow(RangeError);
  });
});

describe("formatBps", () => {
  it("shows basis points as a percentage", () => {
    expect(formatBps(5000)).toBe("50%");
    expect(formatBps(250)).toBe("2.5%");
    expect(formatBps(1)).toBe("0.01%");
    expect(formatBps(10_000)).toBe("100%");
  });

  it("rejects values outside 0 to 10,000", () => {
    expect(() => formatBps(10_001)).toThrow(RangeError);
    expect(() => formatBps(-1)).toThrow(RangeError);
  });
});

describe("formatDate", () => {
  it("shows a Unix time as a UTC calendar date", () => {
    expect(formatDate(1_803_859_200)).toBe("1 Mar 2027");
    expect(formatDate(1_803_859_199)).toBe("28 Feb 2027");
  });
});

describe("admin form parsing", () => {
  it("reads millimetres with one decimal into tenths", () => {
    expect([parseRainfall("300"), parseRainfall(" 300.5 "), parseRainfall("0")]).toEqual([3000, 3005, 0]);
    expect([parseRainfall("300.55"), parseRainfall("-1"), parseRainfall("")]).toEqual([null, null, null]);
  });

  it("reads percentages with two decimals into basis points, at most 100%", () => {
    expect([parsePercent("50"), parsePercent("2.5"), parsePercent("0.01"), parsePercent("100")]).toEqual([5000, 250, 1, 10000]);
    expect([parsePercent("100.01"), parsePercent("1.234"), parsePercent("x")]).toEqual([null, null, null]);
  });

  it("reads a calendar date as midnight UTC and refuses impossible dates", () => {
    expect(parseDate("2027-03-01")).toBe(1_803_859_200);
    expect([parseDate("2027-02-30"), parseDate("1/3/2027"), parseDate("")]).toEqual([null, null, null]);
  });
});

