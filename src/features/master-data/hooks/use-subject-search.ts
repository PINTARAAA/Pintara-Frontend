import * as React from "react"

import type { Subject } from "@/types/master-data"

function useSubjectSearch(subjects: Subject[]) {
  const [query, setQuery] = React.useState("")

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return q
      ? subjects.filter((s) => s.name.toLowerCase().includes(q))
      : subjects
  }, [subjects, query])

  return { query, setQuery, filtered }
}

export { useSubjectSearch }
