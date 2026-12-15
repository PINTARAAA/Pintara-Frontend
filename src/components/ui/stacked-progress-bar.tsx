import * as React from "react"

import type { StatusTone } from "@/lib/constants"
import { cn } from "@/lib/styles"

type Segment = {
  label: string
  value: number
  tone?: StatusTone | "primary"
}

const segmentColor: Record<NonNullable<Segment["tone"]>, string> = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
  neutral: "bg-neutral-700",
  primary: "bg-primary-surface-default",
}

function StackedProgressBar({
  segments,
  total,
  showLegend,
  remainderLabel,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  segments: Segment[]
  total?: number
  showLegend?: boolean
  remainderLabel?: string
}) {
  const sum = segments.reduce((acc, s) => acc + Math.max(s.value, 0), 0)
  const max = Math.max(total ?? sum, sum, 1)
  const remainder = max - sum
  const summary = [
    ...segments.map((s) => `${s.label} ${s.value}`),
    ...(remainderLabel && remainder > 0
      ? [`${remainderLabel} ${remainder}`]
      : []),
  ].join(", ")

  return (
    <div
      data-slot="stacked-progress-bar"
      className={cn("flex w-full flex-col gap-ns-m", className)}
      {...props}
    >
      <div
        role="img"
        aria-label={`${summary} dari total ${max}`}
        className="flex h-2 w-full overflow-hidden rounded-full bg-grayscale-surface-disabled"
      >
        {segments.map((s) =>
          s.value > 0 ? (
            <span
              key={s.label}
              className={cn(
                "h-full min-w-1 shrink-0",
                segmentColor[s.tone ?? "primary"]
              )}
              style={{ width: `${(s.value / max) * 100}%` }}
            />
          ) : null
        )}
      </div>
      {showLegend && (
        <ul className="flex flex-wrap gap-x-ns-l gap-y-ns-s text-caption text-grayscale-text-body">
          {segments.map((s) => (
            <li key={s.label} className="inline-flex items-center gap-ns-xs">
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rounded-full",
                  segmentColor[s.tone ?? "primary"]
                )}
              />
              {s.label} · {s.value}
            </li>
          ))}
          {remainderLabel && remainder > 0 && (
            <li className="inline-flex items-center gap-ns-xs">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-grayscale-surface-disabled ring-1 ring-grayscale-border-default ring-inset"
              />
              {remainderLabel} · {remainder}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}

export { StackedProgressBar }
