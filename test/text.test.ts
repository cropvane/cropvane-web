import { describe, expect, it } from "vitest";
import { fill, regionName } from "@/lib/text";

describe("text helpers", () => {
  it("fills named placeholders and leaves unknown ones", () => {
    expect(fill("Pays {payout} below {trigger}. {other}", { payout: "50%", trigger: "300 mm" })).toBe(
      "Pays 50% below 300 mm. {other}",
    );
  });

  it("names known regions and falls back to the id", () => {
    expect(regionName("KE_MACHAK")).toBe("Machakos, Kenya");
    expect(regionName("XX_NEW")).toBe("XX_NEW");
  });
});
