import { describe, expect, it } from "vitest";
import { gaugeScale } from "@/lib/gauge";

describe("gaugeScale", () => {
  it("leaves 25% of room above the flood line, on a round step", () => {
    // Flood at 900 mm -> needs 1,125 mm -> step 200 mm -> top 1,200 mm.
    const scale = gaugeScale({ droughtMmX10: 3000, floodMmX10: 9000 });
    expect(scale.maxMmX10).toBe(12_000);
    expect(scale.ticksMmX10).toEqual([0, 2000, 4000, 6000, 8000, 10_000, 12_000]);
  });

  it("never draws more than eight major ticks", () => {
    for (const flood of [1000, 5000, 9000, 20_000, 80_000, 1_000_000]) {
      const scale = gaugeScale({ droughtMmX10: 500, floodMmX10: flood });
      expect(scale.ticksMmX10.length - 1).toBeLessThanOrEqual(8);
      expect(scale.maxMmX10).toBeGreaterThanOrEqual(flood * 1.25);
    }
  });

  it("grows to contain rainfall above the flood line", () => {
    const scale = gaugeScale({ droughtMmX10: 3000, floodMmX10: 9000, rainfallMmX10: 15_500 });
    expect(scale.maxMmX10).toBeGreaterThanOrEqual(15_500);
    expect(scale.position(15_500)).toBeLessThanOrEqual(1);
  });

  it("maps values to a clamped fraction of the height", () => {
    const scale = gaugeScale({ droughtMmX10: 3000, floodMmX10: 9000 });
    expect(scale.position(0)).toBe(0);
    expect(scale.position(6000)).toBe(0.5);
    expect(scale.position(12_000)).toBe(1);
    expect(scale.position(-5)).toBe(0);
    expect(scale.position(99_999)).toBe(1);
  });

  it("rejects triggers in the wrong order or negative values", () => {
    expect(() => gaugeScale({ droughtMmX10: 9000, floodMmX10: 3000 })).toThrow(RangeError);
    expect(() => gaugeScale({ droughtMmX10: 3000, floodMmX10: 3000 })).toThrow(RangeError);
    expect(() => gaugeScale({ droughtMmX10: -1, floodMmX10: 3000 })).toThrow(RangeError);
    expect(() => gaugeScale({ droughtMmX10: 1, floodMmX10: 3000, rainfallMmX10: -1 })).toThrow(RangeError);
  });
});
