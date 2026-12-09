import { queryOptions } from "@tanstack/react-query"

import { monthKey } from "@/features/keuangan/api/honor"
import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  IssueBillsResult,
  IssueSkipReason,
  Tariff,
} from "@/types/keuangan"

export async function getTariffs(): Promise<Tariff[]> {
  const { data } = await httpClient.get<{ rates: Tariff[] }>("/pengelola/tarif")
  return data.rates
}

export const tariffsQuery = () =>
  queryOptions({
    queryKey: queryKeys.laporanKeuangan.tariffs,
    queryFn: getTariffs,
  })

export async function saveTariffs(rates: Tariff[]): Promise<Tariff[]> {
  const { data } = await httpClient.put<{ rates: Tariff[] }>(
    "/pengelola/tarif",
    { rates }
  )
  return data.rates
}

export async function issueBills(month: Date): Promise<IssueBillsResult> {
  const { data } = await httpClient.post<IssueBillsResult>(
    "/pengelola/tagihan/terbitkan",
    { month: monthKey(month) }
  )
  return data
}

export const isAlreadyGeneratedError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_generated"

export function countSkipped(result: Pick<IssueBillsResult, "skipped">) {
  const counts: Record<IssueSkipReason, number> = {
    sudah_ada: 0,
    tidak_ada_sesi: 0,
    tarif_belum_diisi: 0,
  }
  for (const row of result.skipped) counts[row.reason] += 1
  return counts
}
