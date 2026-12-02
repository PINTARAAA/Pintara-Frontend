import type * as React from "react"

import { cn } from "@/lib/styles"

/*
 * Spinner · Figma PINTARA → Components → 06 · Feedback & Overlay → Loader
 *
 * Cincin Track (Primary/Surface/subtitle) dengan Arc 120° (Primary/Surface/
 * default) yang berputar 360° tiap 1 s, linear. Ukuran: sm 20/2.5,
 * md 32/3, lg 48/4. Dengan prefers-reduced-motion cincin diam dan Arc
 * berdenyut. `SpinnerRing` juga dipakai Brand loader (80/4).
 *
 * <Spinner size="sm" label="Menyimpan" />
 */
const SIZES = {
  sm: { size: 20, stroke: 2.5 },
  md: { size: 32, stroke: 3 },
  lg: { size: 48, stroke: 4 },
} as const

function SpinnerRing({
  size,
  stroke,
  className,
}: {
  size: number
  stroke: number
  className?: string
}) {
  const c = size / 2
  const r = (size - stroke) / 2
  /* Arc dari jam 12 searah jarum jam sejauh 120° */
  const end = Math.PI / 6
  const x = c + r * Math.cos(end)
  const y = c + r * Math.sin(end)

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      className={cn(
        "shrink-0 animate-spin motion-reduce:animate-none",
        className
      )}
    >
      <circle
        cx={c}
        cy={c}
        r={r}
        strokeWidth={stroke}
        className="stroke-primary-surface-subtitle"
      />
      <path
        d={`M ${c} ${c - r} A ${r} ${r} 0 0 1 ${x} ${y}`}
        strokeWidth={stroke}
        strokeLinecap="round"
        className="stroke-primary-surface-default motion-reduce:animate-pulse"
      />
    </svg>
  )
}

function Spinner({
  size = "md",
  label = "Memuat",
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  size?: keyof typeof SIZES
  label?: string
}) {
  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn("inline-flex", className)}
      {...props}
    >
      <SpinnerRing {...SIZES[size]} />
    </span>
  )
}

export { Spinner, SpinnerRing }
