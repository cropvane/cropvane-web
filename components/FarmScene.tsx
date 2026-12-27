/**
 * The home page illustration: a smallholding under the season's sky. The
 * weather follows the rainfall: sun and dry ground below the drought line,
 * passing rain between the lines, a storm and standing water above the flood
 * line. Decorative; the figures are read from the card beside it.
 */
export function FarmScene({ mmX10 }: { mmX10: number }) {
  const weather = mmX10 < 3000 ? "drought" : mmX10 > 9000 ? "flood" : "season";
  const wet = Math.min(1, mmX10 / 12000);
  const drops = Math.round(wet * 90);

  return (
    <svg className="farm" data-weather={weather} viewBox="0 40 1200 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="farm-sun" cx="930" cy="120" r="52" />
      <g className="farm-cloud" style={{ opacity: 0.25 + wet * 0.75 }}>
        <path d="M120 120c0-30 30-48 58-38 10-34 66-42 86-8 30-10 62 10 58 40 30 0 34 38 4 40H136c-32-2-42-32-16-34Z" />
        <path d="M560 80c0-22 22-36 44-28 8-26 50-32 66-6 24-8 48 8 44 30 22 0 26 30 2 30H574c-24-2-32-24-14-26Z" />
        <path d="M900 130c0-26 26-42 50-32 8-28 56-36 72-8 26-8 54 10 50 34 26 2 28 34 2 36H914c-28-2-36-28-14-30Z" />
      </g>
      <path className="farm-far" d="M0 260 190 150l140 80 170-130 190 140 150-90 160 110 200-100v260H0Z" />
      <path className="farm-mid" d="M0 290c180-60 320-20 470 0s300-60 460-40 200 30 270 10v160H0Z" />
      <path className="farm-near" d="M0 330c200-40 380 20 600 6s400-40 600-10v94H0Z" />
      {/* House */}
      <g transform="translate(262 262)">
        <path className="farm-wall" d="M0 34h92v54H0Z" />
        <path className="farm-roof" d="M-12 36 46 0l58 36Z" />
        <path className="farm-door" d="M36 56h22v32H36Z" />
      </g>
      {/* Crop rows */}
      <g className="farm-crop">
        {Array.from({ length: 31 }, (_, i) => (
          <path key={i} d={`M${390 + i * 25} ${392 - (i % 3) * 5}v-34m0 14c-12-2-14-12-14-12m14 2c12-2 14-12 14-12`} />
        ))}
      </g>
      <path className="farm-water" d="M0 380c200-14 380 12 600 0s400-12 600 0v40H0Z" />
      <g className="farm-rain">
        {Array.from({ length: drops }, (_, i) => (
          <line
            key={i}
            x1={(i * 137) % 1200}
            y1={(i * 71) % 300}
            x2={((i * 137) % 1200) - 8}
            y2={((i * 71) % 300) + 22}
            style={{ animationDelay: `${-(i % 11) / 10}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
