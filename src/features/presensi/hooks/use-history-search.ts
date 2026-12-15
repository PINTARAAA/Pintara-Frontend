import * as React from "react"

import type { TutorSession } from "@/types/presensi"

const text = (value: string) => value.trim().toLowerCase()

export const historyTopic = (s: TutorSession) => {
  const record = s.record
  if (!record) return "Belum diisi"
  if (!record.held)
    return record.cancelReason
      ? `Tidak terlaksana: ${record.cancelReason}`
      : "Tidak terlaksana"
  return record.topic ?? ""
}

export function useHistorySearch(items: TutorSession[]) {
  const [query, setQuery] = React.useState("")

  const filtered = React.useMemo(() => {
    const needle = text(query)
    if (!needle) return items
    return items.filter((s) =>
      [s.subject, s.student.name, historyTopic(s)].some((field) =>
        text(field).includes(needle)
      )
    )
  }, [items, query])

  return { query, setQuery, filtered }
}
