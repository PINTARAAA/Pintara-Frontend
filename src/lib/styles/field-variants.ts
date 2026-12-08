import { cva, type VariantProps } from "class-variance-authority"

export const fieldControlVariants = cva(
  "w-full min-w-0 border border-grayscale-border-default bg-grayscale-surface-default font-normal text-grayscale-text-body transition-colors outline-none placeholder:text-grayscale-text-subtitle hover:border-grayscale-border-darker focus-visible:border-primary-border-default focus-visible:ring-1 focus-visible:ring-primary-border-default focus-visible:ring-inset aria-invalid:border-error aria-invalid:focus-visible:ring-error disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-grayscale-border-disabled disabled:bg-grayscale-surface-disabled",
  {
    variants: {
      size: {
        sm: "rounded-(--comp-radius-sm) px-(--comp-px-sm) text-subtitle",
        default: "rounded-(--comp-radius-md) px-(--comp-px-md) text-subtitle",
        lg: "rounded-(--comp-radius-lg) px-(--comp-px-lg) text-body",
      },
    },
    defaultVariants: { size: "default" },
  }
)

export const fieldHeight = {
  sm: "h-9",
  default: "h-12",
  lg: "h-16",
} as const

export const choiceLabelVariants = cva(
  "inline-flex cursor-pointer items-center font-normal text-grayscale-text-body select-none has-data-disabled:cursor-not-allowed has-data-disabled:text-grayscale-text-disabled",
  {
    variants: {
      size: {
        sm: "min-h-9 gap-(--comp-gap-sm) text-subtitle",
        default: "min-h-12 gap-(--comp-gap-md) text-subtitle",
        lg: "min-h-16 gap-(--comp-gap-lg) text-body",
      },
    },
    defaultVariants: { size: "default" },
  }
)

export const choiceFocusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-border-lighter"

export type FieldSize = NonNullable<
  VariantProps<typeof fieldControlVariants>["size"]
>
