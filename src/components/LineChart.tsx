export type LineChartPoint = { label: string; value: number | null };

export default function LineChart({
  points,
  width = 640,
  height = 200,
  formatValue = (v) => String(v),
}: {
  points: LineChartPoint[];
  width?: number;
  height?: number;
  formatValue?: (v: number) => string;
}) {
  const marginLeft = 12;
  const marginRight = 12;
  const marginTop = 20;
  const marginBottom = 24;
  const plotWidth = width - marginLeft - marginRight;
  const plotHeight = height - marginTop - marginBottom;

  const values = points.map((p) => p.value).filter((v): v is number => v !== null);
  const min = 0;
  const max = Math.max(1, ...values);

  function yFor(value: number) {
    const clamped = Math.max(min, Math.min(max, value));
    return marginTop + (1 - (clamped - min) / (max - min)) * plotHeight;
  }

  function xFor(i: number) {
    if (points.length <= 1) return marginLeft + plotWidth / 2;
    return marginLeft + (i / (points.length - 1)) * plotWidth;
  }

  const runs: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  points.forEach((p) => {
    if (p.value === null) {
      if (current.length) runs.push(current);
      current = [];
      return;
    }
    current.push({ x: xFor(points.indexOf(p)), y: yFor(p.value) });
  });
  if (current.length) runs.push(current);

  const labelEvery = points.length <= 8 ? 1 : points.length <= 16 ? 2 : 3;
  let lastNonNullIndex = -1;
  points.forEach((p, i) => {
    if (p.value !== null) lastNonNullIndex = i;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img">
      <line x1={marginLeft} x2={width - marginRight} y1={yFor(0)} y2={yFor(0)} stroke="var(--border)" strokeWidth={1} />

      {points.map((p, i) =>
        i % labelEvery === 0 ? (
          <text key={`x-${i}`} x={xFor(i)} y={height - 6} textAnchor="middle" fontSize={9} fill="var(--ink-soft)">
            {p.label}
          </text>
        ) : null
      )}

      {runs.map((run, i) =>
        run.length > 1 ? (
          <polyline
            key={`run-${i}`}
            points={run.map((pt) => `${pt.x},${pt.y}`).join(" ")}
            fill="none"
            stroke="var(--accent-strong)"
            strokeWidth={2}
          />
        ) : null
      )}

      {points.map((p, i) =>
        p.value !== null ? <circle key={`dot-${i}`} cx={xFor(i)} cy={yFor(p.value)} r={3} fill="var(--accent-strong)" /> : null
      )}

      {lastNonNullIndex >= 0 && (
        <text
          x={xFor(lastNonNullIndex)}
          y={yFor(points[lastNonNullIndex].value as number) - 8}
          textAnchor="middle"
          fontSize={10}
          fontWeight={700}
          fill="var(--ink)"
        >
          {formatValue(points[lastNonNullIndex].value as number)}
        </text>
      )}
    </svg>
  );
}
