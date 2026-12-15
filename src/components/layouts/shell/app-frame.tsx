import * as React from "react"

import { cn } from "@/lib/styles"

function AppFrame({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className="min-h-dvh bg-grayscale-surface-disabled">
      <div
        data-slot="app-frame"
        className={cn(
          "relative flex min-h-dvh w-full flex-col bg-grayscale-surface-subtitle",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

export { AppFrame }
