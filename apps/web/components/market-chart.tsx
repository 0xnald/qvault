"use client";
import { useEffect, useState } from "react";
type Point = {
  time: number;
  close: number;
  open: number;
  high: number;
  low: number;
};
type Range = "1H" | "24H" | "7D" | "30D" | "ALL";
const ranges: Range[] = ["1H", "24H", "7D", "30D", "ALL"];
export function MarketChart() {
  const [range, setRange] = useState<Range>("24H");
  const [points, setPoints] = useState<Point[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    fetch("/api/markets/history?range=" + range, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw Error("Unavailable");
        return response.json() as Promise<{ points: Point[] }>;
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setPoints(data.points);
          setStatus(data.points.length ? "ready" : "unavailable");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("unavailable");
      });
    return () => controller.abort();
  }, [range]);
  const values = points.map((point) => point.close);
  const min = Math.min(...values),
    max = Math.max(...values);
  const spread = Math.max(max - min, max * 0.001);
  const coords = points.map((point, i) => ({
    x: 12 + (i / Math.max(1, points.length - 1)) * 776,
    y: 190 - ((point.close - min) / spread) * 160,
  }));
  const path = coords
    .map(
      (point, i) =>
        (i ? "L" : "M") + point.x.toFixed(1) + " " + point.y.toFixed(1),
    )
    .join(" ");
  const selected = hover === null ? points.at(-1) : points[hover];
  return (
    <section
      className="panel market-chart-panel"
      aria-label="HYPE spot market history"
    >
      <div className="panel-title">
        <div>
          <span className="eyebrow">MARKET REFERENCE</span>
          <h2>HYPE / USDC</h2>
        </div>
        <div className="chart-ranges" aria-label="Market chart range">
          {ranges.map((item) => (
            <button
              key={item}
              className={item === range ? "active" : ""}
              aria-pressed={item === range}
              onClick={() => setRange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="market-chart-head">
        <strong className="mono">
          {selected
            ? selected.close.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              }) + " USDC"
            : "—"}
        </strong>
        <span>Hyperliquid spot · indicative market price</span>
      </div>
      {status === "ready" ? (
        <svg
          viewBox="0 0 800 230"
          role="img"
          aria-label={"HYPE/USDC market chart, " + range + " range"}
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setHover(
              Math.max(
                0,
                Math.min(
                  points.length - 1,
                  Math.round(
                    ((event.clientX - rect.left) / rect.width) *
                      (points.length - 1),
                  ),
                ),
              ),
            );
          }}
          onPointerLeave={() => setHover(null)}
        >
          <path
            d="M12 30H788M12 110H788M12 190H788"
            stroke="currentColor"
            strokeOpacity=".12"
            strokeDasharray="4 6"
          />
          <path
            d={path}
            fill="none"
            stroke="#34b7dd"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {hover !== null && coords[hover] && (
            <>
              <line
                x1={coords[hover].x}
                x2={coords[hover].x}
                y1="20"
                y2="205"
                stroke="#90a7ad"
                strokeDasharray="4 4"
              />
              <circle
                cx={coords[hover].x}
                cy={coords[hover].y}
                r="5"
                fill="#34b7dd"
              />
            </>
          )}
        </svg>
      ) : (
        <div className="chart-empty" role="status">
          {status === "loading"
            ? "Loading market candles…"
            : "Historical market candles are unavailable right now."}
        </div>
      )}
      <div className="chart-foot">
        <span>
          Past prices are market references, not portfolio performance.
        </span>
        <span>
          {points.length
            ? points.length + " observed candles"
            : "No fabricated history"}
        </span>
      </div>
    </section>
  );
}
