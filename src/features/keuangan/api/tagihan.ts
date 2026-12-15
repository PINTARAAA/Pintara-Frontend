import { monthKey } from "@/features/keuangan/api/honor"
import { httpClient, isApiError } from "@/lib/api"
import type { IssueBillsResult, IssueSkipReason } from "@/types/keuangan"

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
