import { useSearchParams } from "react-router"

import type { ConsultationStatus } from "@/types/konsultasi"

export const ALL = "semua"

export type KonsultasiFilterKey = "q" | "status"

const STATUSES: ConsultationStatus[] = [
  "baru",
  "dihubungi",
  "jadi_akun",
  "ditutup",
]

export function useKonsultasiFilter() {
  const [params, setParams] = useSearchParams()

  const statusParam = params.get("status")
  const filter = {
    query: params.get("q") ?? "",
    status: STATUSES.find((s) => s === statusParam),
  }

  const update = (patch: Partial<Record<KonsultasiFilterKey, string>>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value?.trim() && value !== ALL) next.set(key, value.trim())
      else next.delete(key)
    }
    setParams(next, { replace: true })
  }

  const reset = () => setParams(new URLSearchParams(), { replace: true })
  const filtered = Boolean(filter.query.trim() || filter.status)

  return { filter, update, reset, filtered }
}
