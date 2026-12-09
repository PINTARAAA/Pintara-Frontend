import * as React from "react"
import { cn, type FieldSize } from "@/lib/styles"

import { Label } from "@/components/ui/label"

function Field({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: FieldSize }) {
  return (
    <div
      data-slot="field"
      data-size={size}
      className={cn(
        "group/field flex w-full flex-col",
        size === "sm" && "gap-(--comp-gap-sm)",
        size === "default" && "gap-(--comp-gap-md)",
        size === "lg" && "gap-(--comp-gap-lg)",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel(props: React.ComponentProps<typeof Label>) {
  return <Label data-slot="field-label" {...props} />
}

function FieldDescription({
  className,
  counter,
  children,
  ...props
}: React.ComponentProps<"p"> & { counter?: React.ReactNode }) {
  return (
    <div
      data-slot="field-description"
      className="flex w-full items-start gap-ns-s text-caption leading-normal text-grayscale-text-caption"
    >
      <p className={cn("min-w-0 flex-1", className)} {...props}>
        {children}
      </p>
      {counter != null && (
        <span className="shrink-0 text-right whitespace-nowrap tabular-nums">
          {counter}
        </span>
      )}
    </div>
  )
}

function FieldError({
  className,
  counter,
  children,
  ...props
}: React.ComponentProps<"p"> & { counter?: React.ReactNode }) {
  return (
    <div
      data-slot="field-error"
      className="flex w-full items-start gap-ns-s text-caption leading-normal"
    >
      <p
        role="alert"
        className={cn("min-w-0 flex-1 text-grayscale-text-negative", className)}
        {...props}
      >
        {children}
      </p>
      {counter != null && (
        <span className="shrink-0 text-right whitespace-nowrap text-grayscale-text-caption tabular-nums">
          {counter}
        </span>
      )}
    </div>
  )
}

export { Field, FieldLabel, FieldDescription, FieldError }
