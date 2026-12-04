import { queryOptions } from "@tanstack/react-query"

import { monthKey } from "@/features/keuangan/api/honor"
import { httpClient, isApiError } from "@/lib/api"
import type {
  IssueBillsResult,
  IssueSkipReason,
  Tariff,
} from "@/types/keuangan"

/*
 * Tarif per sesi & penerbitan tagihan (temuan #42).
 *
 *   getTariffs()        → GET  /pengelola/tarif
 *   saveTariffs(rates)  → PUT  /pengelola/tarif
 *   issueBills(month)   → POST /pengelola/tagihan/terbitkan
 *
 * PUT hanya menambah atau memperbarui baris (kunci jenjang + mapel); belum
 * ada cara menghapus tarif. Penerbitan idempoten per siswa + periode, jadi
 * aman diulang untuk menagih siswa yang baru punya jadwal.
 */

export async function getTariffs(): Promise<Tariff[]> {
  const { data } = await httpClient.get<{ rates: Tariff[] }>("/pengelola/tarif")
  return data.rates
}

export const tariffsQuery = () =>
  queryOptions({
    queryKey: ["laporan-keuangan", "tarif"],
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

/*
 * 409 already_generated: tidak ada tagihan baru karena siswa yang punya sesi
 * sudah ditagih. Sisa BUG-09: juga muncul bila sebagian siswa lain tidak
 * punya sesi/tarif, dan alasan mereka tidak ikut dikirim.
 */
export const isAlreadyGeneratedError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_generated"

/* Jumlah siswa per alasan dilewati */
export function countSkipped(result: Pick<IssueBillsResult, "skipped">) {
  const counts: Record<IssueSkipReason, number> = {
    sudah_ada: 0,
    tidak_ada_sesi: 0,
    tarif_belum_diisi: 0,
  }
  for (const row of result.skipped) counts[row.reason] += 1
  return counts
}
