import messages from "@/messages/en.json";
import { formatRainfall } from "@/lib/format";
import { gaugeScale, type GaugeInput } from "@/lib/gauge";

interface RainGaugeProps extends GaugeInput {
  /** Accessible name of the drawing, e.g. the product it belongs to. */
  label: string;
}

// Drawing area, in SVG units.
const TOP = 16;
const BOTTOM = 304;
const TUBE_X = 56;
const TUBE_W = 36;
const HEIGHT = BOTTOM - TOP;

/**
 * The rain gauge from docs/DESIGN.md: the season's rainfall as a filled
 * column, with the drought and flood triggers marked on its scale.
 */
export function RainGauge({ droughtMmX10, floodMmX10, rainfallMmX10, label }: RainGaugeProps) {
  const scale = gaugeScale({ droughtMmX10, floodMmX10, ...(rainfallMmX10 === undefined ? {} : { rainfallMmX10 }) });
  const y = (mmX10: number) => BOTTOM - scale.position(mmX10) * HEIGHT;

  const summary = [
    `${messages.gauge.drought}: ${formatRainfall(droughtMmX10)}`,
    `${messages.gauge.flood}: ${formatRainfall(floodMmX10)}`,
    rainfallMmX10 === undefined ? null : `${messages.gauge.soFar}: ${formatRainfall(rainfallMmX10)}`,
  ]
    .filter(Boolean)
    .join(". ");

  const markers = [
    { mmX10: floodMmX10, text: messages.gauge.flood, color: "var(--flood)" },
    { mmX10: droughtMmX10, text: messages.gauge.drought, color: "var(--drought)" },
  ];

  return (
    <svg viewBox="0 0 280 320" role="img" aria-label={`${label}. ${summary}.`} className="h-auto w-full max-w-[280px]">
      {/* Tube */}
      <rect
        x={TUBE_X}
        y={TOP}
        width={TUBE_W}
        height={HEIGHT}
        rx={4}
        style={{ fill: "var(--surface)", stroke: "var(--line)", strokeWidth: 2 }}
      />
      {/* Rain so far */}
      {rainfallMmX10 !== undefined && (
        <rect
          x={TUBE_X + 2}
          y={y(rainfallMmX10)}
          width={TUBE_W - 4}
          height={BOTTOM - y(rainfallMmX10)}
          rx={2}
          style={{ fill: "var(--rain)", opacity: 0.85 }}
        />
      )}
      {/* Scale */}
      {scale.ticksMmX10.map((tick) => (
        <g key={tick}>
          <line x1={TUBE_X - 10} x2={TUBE_X} y1={y(tick)} y2={y(tick)} style={{ stroke: "var(--soil-muted)", strokeWidth: 1.5 }} />
          <text
            x={TUBE_X - 14}
            y={y(tick)}
            textAnchor="end"
            dominantBaseline="middle"
            style={{ fill: "var(--soil-muted)", fontSize: 11, fontVariantNumeric: "tabular-nums" }}
          >
            {tick / 10}
          </text>
        </g>
      ))}
      {/* Trigger lines */}
      {markers.map(({ mmX10, text, color }) => (
        <g key={text}>
          <line
            x1={TUBE_X - 4}
            x2={TUBE_X + TUBE_W + 12}
            y1={y(mmX10)}
            y2={y(mmX10)}
            style={{ stroke: color, strokeWidth: 3, strokeDasharray: "6 4" }}
          />
          <text x={TUBE_X + TUBE_W + 18} y={y(mmX10) - 4} style={{ fill: color, fontSize: 13, fontWeight: 700 }}>
            {text}
          </text>
          <text x={TUBE_X + TUBE_W + 18} y={y(mmX10) + 13} style={{ fill: "var(--soil)", fontSize: 12 }}>
            {formatRainfall(mmX10)}
          </text>
        </g>
      ))}
      <text x={TUBE_X + TUBE_W / 2} y={BOTTOM + 14} textAnchor="middle" style={{ fill: "var(--soil-muted)", fontSize: 11 }}>
        mm
      </text>
    </svg>
  );
}
