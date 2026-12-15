import * as React from "react"

import type { FilterFieldDef, FilterValues } from "@/components"
import { STATUS_MAP } from "@/lib/constants"
import type { TutorSession, ValidationStatus } from "@/types/presensi"

const STATUSES: ValidationStatus[] = [
  "belum_divalidasi",
  "keberatan",
  "sudah_divalidasi",
]

const text = (value: string) => value.trim().toLowerCase()

export function useFilledFilter(items: TutorSession[]) {
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<FilterValues>({})

  const filters = React.useMemo<FilterFieldDef[]>(() => {
    const students = [...new Set(items.map((s) => s.student.name))].sort()
    return [
      {
        id: "status",
        label: "Status",
        options: STATUSES.map((status) => ({
          value: status,
          label: STATUS_MAP.presensi[status].label,
        })),
      },
      {
        id: "student",
        label: "Siswa",
        options: students.map((name) => ({ value: name, label: name })),
      },
    ]
  }, [items])

  const filtered = React.useMemo(() => {
    const needle = text(query)
    return items.filter((s) => {
      if (values.status && s.record?.validation !== values.status) return false
      if (values.student && s.student.name !== values.student) return false
      if (!needle) return true
      return [s.subject, s.student.name].some((f) => text(f).includes(needle))
    })
  }, [items, query, values])

  return { query, setQuery, values, setValues, filters, filtered }
}
