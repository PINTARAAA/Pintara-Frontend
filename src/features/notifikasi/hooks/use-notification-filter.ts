import * as React from "react"

import type { FilterFieldDef, FilterValues } from "@/components"
import { presentBody } from "@/features/notifikasi/lib"
import type { AppNotification } from "@/types/notifikasi"

const text = (value: string) => value.trim().toLowerCase()

export function useNotificationFilter<Kind extends string>(
  items: AppNotification<Kind>[],
  kindLabels: Record<Kind, string>
) {
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<FilterValues>({})

  const filters = React.useMemo<FilterFieldDef[]>(() => {
    const kinds = [...new Set(items.map((n) => n.kind))]
    return [
      {
        id: "read",
        label: "Status",
        options: [
          { value: "unread", label: "Belum dibaca" },
          { value: "read", label: "Sudah dibaca" },
        ],
      },
      ...(kinds.length > 1
        ? [
            {
              id: "kind",
              label: "Jenis",
              options: kinds.map((kind) => ({
                value: kind,
                label: kindLabels[kind] ?? kind,
              })),
            },
          ]
        : []),
    ]
  }, [items, kindLabels])

  const filtered = React.useMemo(() => {
    const needle = text(query)
    return items.filter((n) => {
      if (values.kind && n.kind !== values.kind) return false
      if (values.read === "unread" && n.read) return false
      if (values.read === "read" && !n.read) return false
      if (!needle) return true
      return [n.title, presentBody(n.body)].some((f) =>
        text(f).includes(needle)
      )
    })
  }, [items, query, values])

  return { query, setQuery, values, setValues, filters, filtered }
}
