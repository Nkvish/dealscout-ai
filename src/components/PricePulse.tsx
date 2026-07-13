import { PricePoint } from "@/lib/types";

export default function PricePulse({
  history,
  width = 72,
  height = 24,
}: {
  history: PricePoint[];
  width?: number;
  height?: number;
}) {
  if (history.length < 2) return null;

  const prices = history.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const points = history.map((p, i) => {
    const x = (i / (history.length - 1)) * width;
    const y = height - ((p.price - min) / range) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const trendingDown = prices[prices.length - 1] < prices[0];
  const stroke = trendingDown ? "var(--color-signal)" : "var(--color-slate-soft)";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden="true"
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={points[points.length - 1].split(",")[0]}
        cy={points[points.length - 1].split(",")[1]}
        r={2}
        fill={stroke}
      />
    </svg>
  );
}
