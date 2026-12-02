import { cn, fieldControlVariants, fieldHeight, type FieldSize } from "@/lib/styles"

/* Utilitas bersama Dropdown, SearchableSelect, Select sheet, OptionSelect */

export type DropdownOption = {
  value: string
  label: string
  /* Nama grup (mis. "SD"), untuk Type=Grouped */
  group?: string
  disabled?: boolean
}

/* Saring opsi: substring label, tidak peka huruf besar/kecil */
export function filterOptions(options: DropdownOption[], query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return options
  return options.filter((o) => o.label.toLowerCase().includes(q))
}

/* Kelompokkan opsi menurut `group`, urutan grup mengikuti kemunculan */
export function groupOptions(options: DropdownOption[]) {
  const groups = new Map<string, DropdownOption[]>()
  for (const o of options) {
    const key = o.group ?? ""
    groups.set(key, [...(groups.get(key) ?? []), o])
  }
  return [...groups].map(([label, items]) => ({ label, items }))
}

/* Ringkas nilai multi-select: "A, B" atau "A +2" */
export function summarizeLabels(labels: string[]) {
  return labels.length <= 2 ? labels.join(", ") : `${labels[0]} +${labels.length - 1}`
}

/* Kelas trigger bersama Select (gaya Input) */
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
