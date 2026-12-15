import * as React from "react"

import type { FilterFieldDef, FilterValues } from "@/components"
import {
  DISPLAY_STATUS_LABEL,
  displayStatusOf,
  type SessionDisplayStatus,
} from "@/features/absensi/lib"
import type { AttendanceSession } from "@/types/absensi"

const STATUSES: SessionDisplayStatus[] = [
  "sudah_divalidasi",
  "keberatan",
  "belum_divalidasi",
  "terjadwal",
  "tidak_terlaksana",
]

const text = (value: string) => value.trim().toLowerCase()

function summarize(items: AttendanceSession[]) {
  return STATUSES.map((status) => ({
    count: items.filter((item) => displayStatusOf(item) === status).length,
    label: DISPLAY_STATUS_LABEL[status].toLowerCase(),
  }))
    .filter((part) => part.count > 0)
    .map((part) => `${part.count} ${part.label}`)
    .join(", ")
}

export function useRiwayatFilter(
  items: AttendanceSession[],
  multipleStudents: boolean
) {
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<FilterValues>({})

  const filters = React.useMemo<FilterFieldDef[]>(() => {
    const subjects = [...new Set(items.map((item) => item.subject))].sort()
    const students = new Map(
      items.map((item) => [item.studentId, item.studentName])
    )
    return [
      {
        id: "status",
        label: "Status",
        options: STATUSES.filter((status) =>
          items.some((item) => displayStatusOf(item) === status)
        ).map((status) => ({
          value: status,
          label: DISPLAY_STATUS_LABEL[status],
        })),
      },
      {
        id: "subject",
        label: "Mata pelajaran",
        options: subjects.map((subject) => ({
          value: subject,
          label: subject,
        })),
      },
      ...(multipleStudents
        ? [
            {
              id: "student",
              label: "Siswa",
              options: [...students].map(([value, label]) => ({
                value,
                label,
              })),
            },
          ]
        : []),
    ]
  }, [items, multipleStudents])

  const filtered = React.useMemo(() => {
    const needle = text(query)
    return items.filter((item) => {
      if (values.status && displayStatusOf(item) !== values.status) return false
      if (values.subject && item.subject !== values.subject) return false
      if (values.student && item.studentId !== values.student) return false
      if (!needle) return true
      return [item.topic, item.subject, item.studentName].some((field) =>
        text(field).includes(needle)
      )
    })
  }, [items, query, values])

  const counts = summarize(filtered)
  const summary =
    filtered.length === items.length
      ? `${items.length} sesi, ${counts}.`
      : filtered.length === 0
        ? `Tidak ada sesi yang cocok dari ${items.length} sesi.`
        : `${filtered.length} dari ${items.length} sesi, ${counts}.`

  return { query, setQuery, values, setValues, filters, filtered, summary }
}
