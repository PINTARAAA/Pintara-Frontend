import * as React from "react"

const SEARCH_DEBOUNCE_MS = 300

function useDebouncedSearch(value: string, onCommit: (value: string) => void) {
  const [draft, setDraft] = React.useState(value)
  const commit = React.useEffectEvent((next: string) => onCommit(next))

  const [synced, setSynced] = React.useState(value)
  if (value !== synced) {
    setSynced(value)
    setDraft(value)
  }

  React.useEffect(() => {
    if (draft.trim() === value.trim()) return
    const timer = window.setTimeout(() => commit(draft), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [draft, value])

  return { draft, setDraft }
}

export { useDebouncedSearch }
