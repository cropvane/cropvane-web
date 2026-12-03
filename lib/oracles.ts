/**
 * Season rainfall so far from the oracle adapters' `GET /readings` (the
 * adapter's docs/API.md), for seasons whose index is not final yet.
 */

export type FetchJson = (url: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

interface Readings {
  days: { rainfall_mm_x10: number | null }[];
}

function isReadings(value: unknown): value is Readings {
  const days = (value as Partial<Readings> | null)?.days;
  return Array.isArray(days) && days.every((d) => d.rainfall_mm_x10 === null || Number.isInteger(d.rainfall_mm_x10));
}

/**
 * The mean, over the oracles that answer, of the rainfall recorded so far in
 * the season (days not yet measured count as nothing); null if none answers.
 */
export async function rainfallSoFar(
  urls: string[],
  region: string,
  period: number,
  fetchJson: FetchJson = (url) => fetch(url),
): Promise<number | null> {
  const sums = await Promise.all(
    urls.map(async (base) => {
      try {
        const response = await fetchJson(`${base}/readings/${encodeURIComponent(region)}/${String(period)}`);
        if (!response.ok) return null;
        const body = await response.json();
        if (!isReadings(body)) return null;
        return body.days.reduce((sum, day) => sum + (day.rainfall_mm_x10 ?? 0), 0);
      } catch {
        return null;
      }
    }),
  );
  const answered = sums.filter((sum): sum is number => sum !== null);
  if (answered.length === 0) return null;
  return Math.floor(answered.reduce((a, b) => a + b, 0) / answered.length);
}
