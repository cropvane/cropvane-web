import { describe, expect, it } from "vitest";
import { type FetchJson, rainfallSoFar } from "@/lib/oracles";

const respond =
  (answers: Record<string, unknown>): FetchJson =>
  (url) => {
    const base = Object.keys(answers).find((b) => url.startsWith(b));
    const body = base === undefined ? undefined : answers[base];
    if (body instanceof Error) return Promise.reject(body);
    return Promise.resolve({ ok: body !== undefined, json: () => Promise.resolve(body) });
  };
const days = (...values: (number | null)[]) => ({ days: values.map((rainfall_mm_x10) => ({ rainfall_mm_x10 })) });

describe("rainfallSoFar", () => {
  it("averages the oracles' sums so far, counting missing days as nothing", async () => {
    const fetchJson = respond({ "https://a": days(10, null, 20), "https://b": days(5, 5, 5) });
    expect(await rainfallSoFar(["https://a", "https://b"], "KE_MACHAK", 202701, fetchJson)).toBe(22);
  });

  it("uses whichever oracles answer, and null when none does", async () => {
    const fetchJson = respond({ "https://a": days(40), "https://b": new Error("down"), "https://c": { nope: true } });
    expect(await rainfallSoFar(["https://a", "https://b", "https://c"], "R", 1, fetchJson)).toBe(40);
    expect(await rainfallSoFar(["https://b"], "R", 1, fetchJson)).toBeNull();
    expect(await rainfallSoFar([], "R", 1, fetchJson)).toBeNull();
  });

  it("asks for the region and period in the adapter's route", async () => {
    const asked: string[] = [];
    await rainfallSoFar(["https://a"], "KE_MACHAK", 202701, (url) => {
      asked.push(url);
      return Promise.resolve({ ok: false, json: () => Promise.resolve(null) });
    });
    expect(asked).toEqual(["https://a/readings/KE_MACHAK/202701"]);
  });
});
