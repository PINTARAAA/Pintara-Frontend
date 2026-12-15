import * as React from "react"

import type { FilterFieldDef, FilterValues } from "@/components"
import { STATUS_MAP } from "@/lib/constants"
import type { TutorSession } from "@/types/presensi"

export type StatusRow = {
  session: TutorSession
  status:
    "keberatan" | "belum_dikumpulkan" | "belum_divalidasi" | "sudah_divalidasi"
}

const text = (value: string) => value.trim().toLowerCase()

export function useStatusFilter(rows: StatusRow[]) {
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<FilterValues>({})

  const filters = React.useMemo<FilterFieldDef[]>(() => {
    const statuses = [...new Set(rows.map((row) => row.status))]
    const students = [...new Set(rows.map((row) => row.session.student.name))]
    return [
      ...(statuses.length > 1
        ? [
            {
              id: "status",
              label: "Status",
              options: statuses.map((status) => ({
                value: status,
                label: STATUS_MAP.presensi[status].label,
              })),
            },
          ]
        : []),
      {
        id: "student",
        label: "Siswa",
        options: students.sort().map((name) => ({ value: name, label: name })),
      },
    ]
  }, [rows])

  const filtered = React.useMemo(() => {
    const needle = text(query)
    return rows.filter(({ session, status }) => {
      if (values.status && status !== values.status) return false
      if (values.student && session.student.name !== values.student)
        return false
      if (!needle) return true
      return [session.subject, session.student.name].some((f) =>
        text(f).includes(needle)
      )
    })
  }, [rows, query, values])

  return { query, setQuery, values, setValues, filters, filtered }
}
