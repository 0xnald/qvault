export function Lattice() {
  return (
    <svg
      className="lattice"
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor">
        {Array.from({ length: 13 }, (_, i) => {
          const r = 55 + i * 16;
          return (
            <polygon
              key={i}
              opacity={0.95 - i * 0.055}
              strokeWidth={i === 0 ? 2 : 0.65}
              points={Array.from({ length: 6 }, (_, j) => {
                const a = ((j * 60 - 30) * Math.PI) / 180;
                return `${300 + r * Math.cos(a)},${300 + r * Math.sin(a)}`;
              }).join(" ")}
            />
          );
        })}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12;
          return (
            <path
              key={i}
              opacity=".24"
              d={`M${300 + 55 * Math.cos(a)} ${300 + 55 * Math.sin(a)} L${300 + 247 * Math.cos(a)} ${300 + 247 * Math.sin(a)}`}
            />
          );
        })}
      </g>
      <g fill="currentColor">
        <circle cx="300" cy="53" r="3" />
        <circle cx="514" cy="423" r="3" />
        <circle cx="86" cy="423" r="3" />
      </g>
      <path
        d="m300 263 24 14v46l-24 14-24-14v-46Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="m300 277 12 7v32l-12 7-12-7v-32Z" stroke="currentColor" />
    </svg>
  );
}
