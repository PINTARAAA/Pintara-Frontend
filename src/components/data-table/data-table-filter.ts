import type { DateRange } from "react-day-picker"

/*
 * Tipe & utilitas filter data table (tanpa komponen) agar aman untuk
 * fast refresh dan bisa dipakai ulang di luar sheet.
 */

export type FilterChoice = { value: string; label: string }

export type FilterFieldDef =
  | {
      type?: "select"
      id: string
      label: string
      options: FilterChoice[]
      /* Teks saat belum dipilih */
      placeholder?: string
    }
  | {
      type: "multiselect"
      id: string
      label: string
      options: FilterChoice[]
    }
  | {
      type: "date-range"
      id: string
      label: string
    }

export type FilterValue = string | string[] | DateRange | null
export type FilterValues = Record<string, FilterValue>

/* Filter dianggap aktif bila punya nilai terisi */
export function isFilterActive(value: FilterValue | undefined) {
  if (value == null) return false
  if (Array.isArray(value)) return value.length > 0
  if (value instanceof Date) return true
  if (typeof value === "object") {
    const range = value as DateRange
    return Boolean(range.from || range.to)
  }
  return value !== ""
}

export function countActiveFilters(
  filters: readonly FilterFieldDef[],
  values: FilterValues
) {
  return filters.filter((f) => isFilterActive(values[f.id])).length
}
