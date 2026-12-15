import * as React from "react"

import type { FilterFieldDef, FilterValues } from "@/components"
import type { TutorSession } from "@/types/presensi"

const text = (value: string) => value.trim().toLowerCase()

export function useHonorSessionFilter(sessions: TutorSession[]) {
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<FilterValues>({})

  const filters = React.useMemo<FilterFieldDef[]>(() => {
    const subjects = [...new Set(sessions.map((s) => s.subject))].sort()
    const students = [...new Set(sessions.map((s) => s.student.name))].sort()
    return [
      {
        id: "subject",
        label: "Mata pelajaran",
        options: subjects.map((name) => ({ value: name, label: name })),
      },
      {
        id: "student",
        label: "Siswa",
        options: students.map((name) => ({ value: name, label: name })),
      },
    ]
  }, [sessions])

  const filtered = React.useMemo(() => {
    const needle = text(query)
    return sessions.filter((s) => {
      if (values.subject && s.subject !== values.subject) return false
      if (values.student && s.student.name !== values.student) return false
      if (!needle) return true
      return [s.subject, s.student.name].some((f) => text(f).includes(needle))
    })
  }, [sessions, query, values])

  return { query, setQuery, values, setValues, filters, filtered }
}
