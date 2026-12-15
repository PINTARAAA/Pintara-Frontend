import * as React from "react"

import type { FilterFieldDef, FilterValues } from "@/components"
import { STATUS_MAP } from "@/lib/constants"
import type { Offer } from "@/types/penawaran"

const text = (value: string) => value.trim().toLowerCase()

export function useOfferHistoryFilter(offers: Offer[]) {
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<FilterValues>({})

  const filters = React.useMemo<FilterFieldDef[]>(() => {
    const statuses = [...new Set(offers.map((o) => o.status))]
    return statuses.length > 1
      ? [
          {
            id: "status",
            label: "Status",
            options: statuses.map((status) => ({
              value: status,
              label: STATUS_MAP.penawaran_tutor[status].label,
            })),
          },
        ]
      : []
  }, [offers])

  const filtered = React.useMemo(() => {
    const needle = text(query)
    return offers.filter((o) => {
      if (values.status && o.status !== values.status) return false
      if (!needle) return true
      return [o.student.name, ...o.subjects].some((f) =>
        text(f).includes(needle)
      )
    })
  }, [offers, query, values])

  return { query, setQuery, values, setValues, filters, filtered }
}
