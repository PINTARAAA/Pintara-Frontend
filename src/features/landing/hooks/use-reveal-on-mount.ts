import * as React from "react"

function useRevealOnMount() {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [])
  return ref
}

export { useRevealOnMount }
