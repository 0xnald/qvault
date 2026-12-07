"use client";
import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number; z: number; id: number };
const points: Point[] = Array.from({ length: 27 }, (_, id) => ({
  x: Math.floor(id / 9) - 1,
  y: Math.floor((id % 9) / 3) - 1,
  z: (id % 3) - 1,
  id,
}));
function project({ x, y, z }: Point, angle: number) {
  const yaw = angle;
  const pitch = -0.28 + Math.sin(angle * 0.6) * 0.12;
  const rotatedX = x * Math.cos(yaw) + z * Math.sin(yaw);
  const rotatedZ = z * Math.cos(yaw) - x * Math.sin(yaw);
  const rotatedY = y * Math.cos(pitch) - rotatedZ * Math.sin(pitch);
  const depth = y * Math.sin(pitch) + rotatedZ * Math.cos(pitch);
  const scale = 1 + depth * 0.13;
  return {
    x: 300 + rotatedX * 92 * scale,
    y: 300 + rotatedY * 92 * scale,
    depth,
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
  const [angle, setAngle] = useState(-0.42);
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
  useEffect(() => {
    if (!active) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last >= 32) {
        setAngle((current) => current + ((now - last || 32) / 1000) * 0.32);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame((now) => {
      last = now;
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);
  const projected = points.map((point) => project(point, angle));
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
            const p = projected[a.id],
              q = projected[b.id];
            return (
              <line
                key={a.id + "-" + b.id}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                stroke="currentColor"
                strokeOpacity={0.16 + (p.depth + q.depth + 2) * 0.075}
                strokeWidth="1"
              />
            );
          })}
          {points.map((point) => {
            const p = projected[point.id];
            return (
              <g key={point.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.depth > 0.5 ? 4 : 2.8}
                  fill="currentColor"
                  fillOpacity={0.36 + (p.depth + 1) * 0.23}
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
          ML-DSA-44 / LOCAL
        </text>
      </svg>
    </div>
  );
}
