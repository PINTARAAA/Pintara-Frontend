import type * as React from "react"

import { cn } from "@/lib/styles"

export function SummaryItem({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-ns-2xs leading-normal", className)}>
      <dt className="text-caption text-grayscale-text-caption">{label}</dt>
      <dd className="text-subtitle font-bold text-grayscale-text-title">
        {children}
      </dd>
    </div>
  )
}
