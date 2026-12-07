"use client";
import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number; z: number; id: number };
const points: Point[] = Array.from({ length: 27 }, (_, id) => ({
  x: Math.floor(id / 9) - 1,
  y: Math.floor((id % 9) / 3) - 1,
  z: (id % 3) - 1,
  id,
}));
function project({ x, y, z }: Point) {
  const scale = 1 + z * 0.13;
  return {
    x: 300 + (x * 92 + z * 46) * scale,
    y: 300 + (y * 92 - z * 42) * scale,
  };
}
const edges = points.flatMap((a) =>
  points
    .filter(
      (b) =>
        b.id > a.id &&
        Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) === 1,
    )
    .map((b) => [a, b] as const),
);
export function Lattice({ decorative = false }: { decorative?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting && !document.hidden),
      { threshold: 0.05 },
    );
    const visibility = () =>
      setActive(!document.hidden && element.getBoundingClientRect().bottom > 0);
    observer.observe(element);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={"quantum-field" + (active ? " is-active" : "")}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const box = event.currentTarget.getBoundingClientRect();
        setTilt({
          x: ((event.clientY - box.top) / box.height - 0.5) * -8,
          y: ((event.clientX - box.left) / box.width - 0.5) * 8,
        });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        transform:
          "perspective(900px) rotateX(" +
          tilt.x +
          "deg) rotateY(" +
          tilt.y +
          "deg)",
      }}
    >
      <svg
        className="lattice"
        viewBox="0 0 600 600"
        fill="none"
        role={decorative ? undefined : "img"}
        aria-hidden={decorative ? true : undefined}
        aria-label={
          decorative
            ? undefined
            : "Illustrative three-dimensional cryptographic lattice, not a quantum computation"
        }
      >
        <circle
          cx="300"
          cy="300"
          r="256"
          stroke="currentColor"
          strokeOpacity=".09"
        />
        <circle
          cx="300"
          cy="300"
          r="195"
          stroke="currentColor"
          strokeOpacity=".11"
          strokeDasharray="2 7"
        />
        <circle
          cx="300"
          cy="300"
          r="126"
          stroke="currentColor"
          strokeOpacity=".1"
        />
        <g className="lattice-core">
          {edges.map(([a, b]) => {
            const p = project(a),
              q = project(b);
            return (
              <line
                key={a.id + "-" + b.id}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                stroke="currentColor"
                strokeOpacity={0.16 + (a.z + b.z + 2) * 0.075}
                strokeWidth="1"
              />
            );
          })}
          {points.map((point) => {
            const p = project(point);
            return (
              <g key={point.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={point.z === 1 ? 4 : 2.8}
                  fill="currentColor"
                  fillOpacity={0.36 + (point.z + 1) * 0.23}
                />
                {point.id === 13 && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="19"
                    stroke="currentColor"
                    strokeOpacity=".55"
                  />
                )}
              </g>
            );
          })}
        </g>
        <path
          d="M300 28v25M300 547v25M28 300h25M547 300h25"
          stroke="currentColor"
          strokeOpacity=".32"
        />
        <text
          x="48"
          y="72"
          fill="currentColor"
          fillOpacity=".5"
          fontSize="8"
          letterSpacing="2"
        >
          LATTICE / CONCEPTUAL MODEL
        </text>
        <text
          x="420"
          y="548"
          fill="currentColor"
          fillOpacity=".5"
          fontSize="8"
          letterSpacing="2"
        >
          ML-DSA-65 / LOCAL
        </text>
      </svg>
    </div>
  );
}
