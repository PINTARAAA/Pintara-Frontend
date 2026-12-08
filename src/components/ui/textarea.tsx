import * as React from "react"
import { cn, fieldControlVariants, type FieldSize } from "@/lib/styles"

const textareaMinHeight: Record<FieldSize, string> = {
  sm: "min-h-20",
  default: "min-h-28",
  lg: "min-h-34",
}

function Textarea({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"textarea"> & { size?: FieldSize }) {
  return (
    <textarea
      data-slot="textarea"
      data-size={size}
      className={cn(
        fieldControlVariants({ size }),
        "flex field-sizing-content py-ns-m leading-normal",
        textareaMinHeight[size],
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
