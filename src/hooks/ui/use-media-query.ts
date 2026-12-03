import * as React from "react"

/*
 * true bila media query cocok, mis. useMediaQuery(DESKTOP_QUERY) untuk
 * memilih komponen berbeda di desktop (Popover) dan mobile (Sheet).
 * Ikut berubah saat jendela diubah ukurannya.
 */
/* breakpoint lg (768px): tablet & desktop memakai tata letak desktop */
export const DESKTOP_QUERY = "(min-width: 48rem)"
/* ≥ 1024px: Sidebar boleh terbuka penuh; di bawahnya (tablet) diciutkan */
export const WIDE_DESKTOP_QUERY = "(min-width: 64rem)"

export function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
