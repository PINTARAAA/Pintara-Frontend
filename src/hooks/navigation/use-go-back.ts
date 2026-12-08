import * as React from "react"
import { useNavigate } from "react-router"

export function useGoBack(fallback = "/") {
  const navigate = useNavigate()
  return React.useCallback(() => {
    const state = window.history.state as { idx?: number } | null
    if ((state?.idx ?? 0) > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }, [navigate, fallback])
}
