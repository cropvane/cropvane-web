/**
 * Geometry of the rain gauge (docs/DESIGN.md, "The characteristic element").
 * All rainfall values are in the contract's unit: tenths of a millimetre.
 */

export interface GaugeInput {
  droughtMmX10: number;
  floodMmX10: number;
  rainfallMmX10?: number;
}

export interface GaugeScale {
  /** Top of the scale, tenths of a millimetre. */
  maxMmX10: number;
  /** Major tick values, tenths of a millimetre, from 0 upward. */
  ticksMmX10: number[];
  /** Fraction of the gauge height (0 bottom, 1 top) for a rainfall value, clamped. */
  position: (mmX10: number) => number;
}

/** Major tick steps in millimetres, smallest first. */
const STEPS_MM = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10_000];
const MAX_MAJOR_TICKS = 8;

/**
 * Chooses a scale that shows both triggers with room above the flood line
 * (25%) and always contains the rainfall so far.
 */
export function gaugeScale({ droughtMmX10, floodMmX10, rainfallMmX10 = 0 }: GaugeInput): GaugeScale {
  if (!(droughtMmX10 >= 0 && floodMmX10 > droughtMmX10 && rainfallMmX10 >= 0)) {
    throw new RangeError("expected 0 <= drought < flood and rainfall >= 0");
  }
  const neededMm = Math.max(Math.ceil((floodMmX10 * 1.25) / 10), Math.ceil(rainfallMmX10 / 10), 1);
  const stepMm =
    STEPS_MM.find((step) => Math.ceil(neededMm / step) <= MAX_MAJOR_TICKS) ?? Math.ceil(neededMm / MAX_MAJOR_TICKS);
  const maxMm = Math.ceil(neededMm / stepMm) * stepMm;
  const maxMmX10 = maxMm * 10;
  const ticksMmX10 = Array.from({ length: maxMm / stepMm + 1 }, (_, i) => i * stepMm * 10);
  const position = (mmX10: number) => Math.min(1, Math.max(0, mmX10 / maxMmX10));
  return { maxMmX10, ticksMmX10, position };
}
