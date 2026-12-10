import * as React from "react"

function useSmoothScroll() {
  React.useEffect(() => {
    const root = document.documentElement
    root.style.scrollBehavior = "smooth"
    return () => {
      root.style.scrollBehavior = ""
    }
  }, [])
}

export { useSmoothScroll }
