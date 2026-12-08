import { useMediaQuery } from "./use-media-query"

const MOBILE_QUERY = "(max-width: 47.999rem)"

export function useIsMobile() {
  return useMediaQuery(MOBILE_QUERY)
}
