import {
  cn,
  fieldControlVariants,
  fieldHeight,
  type FieldSize,
} from "@/lib/styles"

export type DropdownOption = {
  value: string
  label: string
  group?: string
  disabled?: boolean
}

export function filterOptions(options: DropdownOption[], query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return options
  return options.filter((o) => o.label.toLowerCase().includes(q))
}

export function groupOptions(options: DropdownOption[]) {
  const groups = new Map<string, DropdownOption[]>()
  for (const o of options) {
    const key = o.group ?? ""
    groups.set(key, [...(groups.get(key) ?? []), o])
  }
  return [...groups].map(([label, items]) => ({ label, items }))
}

export function summarizeLabels(labels: string[]) {
  return labels.length <= 2
    ? labels.join(", ")
    : `${labels[0]} +${labels.length - 1}`
}

export function selectTriggerClass(size: FieldSize = "default") {
  return cn(
    fieldControlVariants({ size }),
    fieldHeight[size],
    "flex items-center justify-between gap-(--comp-gap-md) text-left whitespace-nowrap data-popup-open:border-primary-border-default data-popup-open:ring-1 data-popup-open:ring-primary-border-default data-popup-open:ring-inset [&_svg]:pointer-events-none [&_svg]:shrink-0"
  )
}

export const selectChevronClass: Record<FieldSize, string> = {
  sm: "size-(--comp-icon-sm)",
  default: "size-(--comp-icon-md)",
  lg: "size-(--comp-icon-lg)",
}
