import { QueryClient } from "@tanstack/react-query"

import { isApiError, isRetryableError } from "./api-error"
const MAX_RETRIES = 1

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        if (failureCount >= MAX_RETRIES) return false
        return isApiError(error) ? isRetryableError(error) : true
      },
      refetchOnWindowFocus: true,
    },
  },
})
