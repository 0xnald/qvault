import type { ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo">
      <svg
        width="35"
        height="43"
        viewBox="0 0 40 50"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M20 2 37 12v26L20 48 3 38V12Z" />
          <path d="m20 13 9 5v14l-9 5-9-5V18Z" />
          <path d="M20 2v11M3 12l8 6m26-6-8 6M20 37v11M3 38l8-6m18 0 8 6" />
        </g>
      </svg>
      {!compact && (
        <span>
          qvault<span className="period">.</span>
        </span>
      )}
    </span>
  );
}

// shadcn-style composable button built on Radix Slot.
export function Button({
  asChild = false,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "primary" | "secondary" | "ghost";
}) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={`button ${variant} ${className}`} {...props} />;
}
