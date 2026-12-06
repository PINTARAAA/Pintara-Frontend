import { useMediaQuery } from "./use-media-query"

/*
 * true bila layar di bawah breakpoint `lg` (768px), tempat AppShell memakai
 * BottomNavigation alih-alih Sidebar. Sidebar shadcn memakai hook ini untuk
 * memilih laci mobile; di sini hasilnya selalu false di tablet/desktop.
 */
const MOBILE_QUERY = "(max-width: 47.999rem)"

export function useIsMobile() {
  return useMediaQuery(MOBILE_QUERY)
}
