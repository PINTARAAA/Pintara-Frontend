import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

import { choiceFocusRing, cn } from "@/lib/styles"

type ChoiceChipOption<T extends string> = { value: T; label: string }

/** Pilihan tunggal berbentuk chip, untuk daftar pendek yang cukup tampil sebaris. */
function ChoiceChips<T extends string>({
  options,
  value,
  onValueChange,
  className,
  ...props
}: Omit<RadioGroupPrimitive.Props, "value" | "onValueChange" | "children"> & {
  options: readonly ChoiceChipOption<T>[]
  value: T | null | undefined
  onValueChange: (value: T) => void
}) {
  return (
    <RadioGroupPrimitive
      data-slot="choice-chips"
      value={value ?? null}
      onValueChange={(v) => onValueChange(v as T)}
      className={cn("flex flex-wrap gap-ns-s", className)}
      {...props}
    >
      {options.map((option) => (
        <RadioPrimitive.Root
          key={option.value}
          value={option.value}
          className={cn(
            "inline-flex min-h-9 items-center rounded-full border border-grayscale-border-default bg-grayscale-surface-default px-ns-m text-subtitle leading-normal text-grayscale-text-body transition-colors hover:bg-primary-surface-subtitle",
            choiceFocusRing,
            "data-checked:border-primary-surface-default data-checked:bg-primary-surface-subtitle data-checked:font-bold data-checked:text-primary-text-primary",
            "aria-invalid:border-error"
          )}
        >
          {option.label}
        </RadioPrimitive.Root>
      ))}
    </RadioGroupPrimitive>
  )
}

export { ChoiceChips }
export type { ChoiceChipOption }
