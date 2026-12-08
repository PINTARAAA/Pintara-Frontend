import type * as React from "react"

import { cn } from "@/lib/styles"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-md bg-grayscale-surface-disabled", className)}
      {...props}
    />
  )
}

export { Skeleton }
