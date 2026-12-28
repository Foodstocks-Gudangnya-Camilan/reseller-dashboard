"use client";

import { useId, useRef, useState } from "react";
import { fmtRp, fmtRpCompact } from "@/lib/format";

export type LineChartPoint = { label: string; value: number | null };

// Formatter functions can't cross the server/client boundary as props, so the
// chart picks its own formatter from this tag instead of accepting one.
const FORMATTERS: Record<"number" | "currency", { value: (v: number) => string; axis: (v: number) => string }> = {
  number: { value: (v) => String(Math.round(v)), axis: (v) => String(Math.round(v)) },
  currency: { value: (v) => fmtRp(v), axis: (v) => fmtRpCompact(v) },
};

// Classic "nice numbers" axis tick algorithm — picks round tick values
// (0 / 1.000 / 2.000, not 0 / 937 / 1874) so the Y axis reads at a glance.
function niceNumber(range: number, round: boolean): number {
  const exponent = Math.floor(Math.log10(range));
  const fraction = range / 10 ** exponent;
  let niceFraction: number;
  if (round) {
    if (fraction < 1.5) niceFraction = 1;
    else if (fraction < 3) niceFraction = 2;
    else if (fraction < 7) niceFraction = 5;
    else niceFraction = 10;
  } else {
    if (fraction <= 1) niceFraction = 1;
    else if (fraction <= 2) niceFraction = 2;
    else if (fraction <= 5) niceFraction = 5;
    else niceFraction = 10;
  }
  return niceFraction * 10 ** exponent;
}

function niceTicks(max: number, tickCount: number): number[] {
  const safeMax = Math.max(max, 1);
  const tickSpacing = niceNumber(safeMax / (tickCount - 1), true);
  const niceMax = Math.ceil(safeMax / tickSpacing) * tickSpacing;
  const ticks: number[] = [];
  for (let v = 0; v <= niceMax + tickSpacing * 0.5; v += tickSpacing) ticks.push(v);
  return ticks;
}

export default function LineChart({
  points,
  width = 640,
  height = 220,
  format = "number",
}: {
  points: LineChartPoint[];
  width?: number;
  height?: number;
  format?: "number" | "currency";
}) {
  const { value: formatValue, axis: formatAxis } = FORMATTERS[format];
  const gradientId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const values = points.map((p) => p.value).filter((v): v is number => v !== null);
  const rawMax = Math.max(0, ...values);
  const ticks = niceTicks(rawMax, 4);
  const max = ticks[ticks.length - 1];

  const axisLabelWidth = Math.max(...ticks.map((t) => formatAxis(t).length)) * 6 + 10;
  const marginLeft = Math.max(28, axisLabelWidth);
  const marginRight = 16;
  const marginTop = 20;
  const marginBottom = 24;
  const plotWidth = width - marginLeft - marginRight;
  const plotHeight = height - marginTop - marginBottom;

  function yFor(value: number) {
    const clamped = Math.max(0, Math.min(max, value));
    return marginTop + (1 - clamped / max) * plotHeight;
  }

  function xFor(i: number) {
    if (points.length <= 1) return marginLeft + plotWidth / 2;
    return marginLeft + (i / (points.length - 1)) * plotWidth;
  }

  const runs: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  points.forEach((p, i) => {
    if (p.value === null) {
      if (current.length) runs.push(current);
      current = [];
      return;
    }
    current.push({ x: xFor(i), y: yFor(p.value) });
  });
  if (current.length) runs.push(current);

  const labelEvery = points.length <= 8 ? 1 : points.length <= 16 ? 2 : 3;
  let lastNonNullIndex = -1;
  points.forEach((p, i) => {
    if (p.value !== null) lastNonNullIndex = i;
  });

  function handleMove(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scale = width / rect.width;
    const svgX = (clientX - rect.left) * scale;
    let nearest = 0;
    let nearestDist = Infinity;
    points.forEach((_, i) => {
      const d = Math.abs(xFor(i) - svgX);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    setHover(points[nearest]?.value !== null ? nearest : null);
  }

  const hoveredPoint = hover !== null ? points[hover] : null;
  const hoveredValue = hoveredPoint?.value ?? null;
  const hoveredX = hover !== null ? xFor(hover) : null;
  const tooltipOnRight = hoveredX !== null && hoveredX < width - width * 0.3;

  const endLabel = (() => {
    if (lastNonNullIndex < 0 || hover !== null) return null;
    const text = formatValue(points[lastNonNullIndex].value as number);
    const labelWidth = text.length * 6.6 + 8;
    const rawX = xFor(lastNonNullIndex);
    const x = Math.min(Math.max(rawX, marginLeft + labelWidth / 2), width - marginRight - labelWidth / 2);
    const rawY = yFor(points[lastNonNullIndex].value as number);
    const y = Math.max(rawY, marginTop + 20);
    return { x, y, text, labelWidth };
  })();

  return (
    <div ref={containerRef} className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full touch-none"
        role="img"
        aria-label="Grafik tren"
        tabIndex={0}
        onMouseMove={(e) => handleMove(e.clientX)}
        onMouseLeave={() => setHover(null)}
        onFocus={() => lastNonNullIndex >= 0 && setHover(lastNonNullIndex)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (hover === null) return;
          const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          let next = hover + dir;
          while (next >= 0 && next < points.length && points[next].value === null) next += dir;
          if (next >= 0 && next < points.length) setHover(next);
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-strong)" stopOpacity={0.16} />
            <stop offset="100%" stopColor="var(--accent-strong)" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Gridlines + Y axis */}
        {ticks.map((t) => (
          <g key={`grid-${t}`}>
            <line
              x1={marginLeft}
              x2={width - marginRight}
              y1={yFor(t)}
              y2={yFor(t)}
              stroke="var(--border)"
              strokeWidth={1}
            />
            <text x={marginLeft - 8} y={yFor(t)} dy={3} textAnchor="end" fontSize={9.5} fill="var(--ink-faint)">
              {formatAxis(t)}
            </text>
          </g>
        ))}

        {/* X axis labels */}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text
              key={`x-${i}`}
              x={xFor(i)}
              y={height - 6}
              textAnchor="middle"
              fontSize={9.5}
              fill="var(--ink-faint)"
            >
              {p.label}
            </text>
          ) : null
        )}

        {/* Area fill under the line */}
        {runs.map((run, i) =>
          run.length > 1 ? (
            <path
              key={`area-${i}`}
              d={`M${run[0].x},${yFor(0)} ${run.map((pt) => `L${pt.x},${pt.y}`).join(" ")} L${run[run.length - 1].x},${yFor(0)} Z`}
              fill={`url(#${gradientId})`}
              stroke="none"
            />
          ) : null
        )}

        {/* Line */}
        {runs.map((run, i) =>
          run.length > 1 ? (
            <polyline
              key={`run-${i}`}
              points={run.map((pt) => `${pt.x},${pt.y}`).join(" ")}
              fill="none"
              stroke="var(--accent-strong)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null
        )}

        {/* Dots (8px, with a surface ring so they read where they cross the line) */}
        {points.map((p, i) =>
          p.value !== null ? (
            <circle
              key={`dot-${i}`}
              cx={xFor(i)}
              cy={yFor(p.value)}
              r={hover === i ? 5 : 4}
              fill="var(--accent-strong)"
              stroke="var(--paper-raised)"
              strokeWidth={2}
            />
          ) : null
        )}

        {/* Hover crosshair */}
        {hover !== null && hoveredValue !== null && (
          <line
            x1={xFor(hover)}
            x2={xFor(hover)}
            y1={marginTop}
            y2={height - marginBottom}
            stroke="var(--ink-faint)"
            strokeWidth={1}
            strokeDasharray="2 3"
          />
        )}

        {/* Endpoint direct label (hidden while hovering a different point) */}
        {endLabel && (
          <g>
            <rect
              x={endLabel.x - endLabel.labelWidth / 2}
              y={endLabel.y - 24}
              width={endLabel.labelWidth}
              height={16}
              rx={4}
              fill="var(--paper-raised)"
            />
            <text
              x={endLabel.x}
              y={endLabel.y - 12}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={700}
              fill="var(--ink)"
            >
              {endLabel.text}
            </text>
          </g>
        )}
      </svg>

      {hover !== null && hoveredPoint && hoveredValue !== null && hoveredX !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 rounded-lg border border-border bg-paper-raised px-2.5 py-1.5 text-[11.5px] shadow-[0_4px_12px_rgba(20,28,44,.12)]"
          style={{
            left: `${(hoveredX / width) * 100}%`,
            transform: tooltipOnRight ? "translate(12px, 4px)" : "translate(calc(-100% - 12px), 4px)",
          }}
        >
          <div className="text-ink-faint">{hoveredPoint.label}</div>
          <div className="font-semibold text-ink">{formatValue(hoveredValue)}</div>
        </div>
      )}
    </div>
  );
}
