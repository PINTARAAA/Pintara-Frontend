import { useSearchParams } from "react-router"

import type { Level, RegistrationStatus } from "@/types/verifikasi"

/*
 * Filter daftar Pendaftaran (tabel, bukan tab status):
 * ?q=…&jenjang=SD|SMP|SMA&status=menunggu_verifikasi|terverifikasi|ditolak
 *
 * Semua status ditampilkan dalam satu tabel; `status` di sini hanya filter
 * (diterapkan di URL, disaring dari daftar yang sudah berisi semua status).
 */
export const ALL = "semua"

export type PendaftaranFilterKey = "q" | "jenjang" | "status"

const STATUSES: RegistrationStatus[] = [
  "menunggu_verifikasi",
  "terverifikasi",
  "ditolak",
]
const LEVELS: Level[] = ["SD", "SMP", "SMA"]

export function usePendaftaranFilter() {
  const [params, setParams] = useSearchParams()

  const levelParam = params.get("jenjang")?.toUpperCase()
  const statusParam = params.get("status")
  const filter = {
    query: params.get("q") ?? "",
    level: LEVELS.find((l) => l === levelParam),
    status: STATUSES.find((s) => s === statusParam),
  }

  /* Satu atau beberapa kunci sekaligus, mis. dari Filter sheet */
  const update = (
    patch: Partial<Record<PendaftaranFilterKey, string | undefined>>
  ) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value?.trim() && value !== ALL) next.set(key, value.trim())
      else next.delete(key)
    }
    setParams(next, { replace: true })
  }

  const reset = () => setParams(new URLSearchParams(), { replace: true })
  const filtered = Boolean(filter.query.trim() || filter.level || filter.status)

  return { filter, update, reset, filtered }
}
