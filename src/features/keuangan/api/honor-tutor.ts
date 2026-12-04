import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError } from "@/lib/api"
import type {
  HonorConfirmInput,
  HonorDetail,
  TutorHonorSummary,
} from "@/types/keuangan"

import { withProofUrls } from "./honor"

/*
 * Honor tutor (temuan #50) · tutor melihat dan mengonfirmasi honor sendiri.
 *
 * Sudah memakai BE:
 *   getTutorHonors()               → GET /tutor/honor
 *   getTutorHonor(bulan)           → GET /tutor/honor/:bulan
 *   confirmTutorHonor(bulan, …)    → POST /tutor/honor/:bulan/konfirmasi
 *
 * Rincian memakai bentuk yang sama dengan rincian pengelola (HonorDetail),
 * jadi layar Rincian Honor dipakai ulang. 404 = honor bulan itu belum
 * dihitung; 409 not_paid = belum ada pembayaran untuk dikonfirmasi.
 */

/* Terbaru dulu (urutan dari BE) */
export async function getTutorHonors(): Promise<TutorHonorSummary[]> {
  const { data } = await httpClient.get<TutorHonorSummary[]>("/tutor/honor")
  return data
}

export const tutorHonorsQuery = () =>
  queryOptions({
    queryKey: ["honor", "tutor", "daftar"],
    queryFn: getTutorHonors,
  })

/* monthParam = "2026-11" */
export async function getTutorHonor(monthParam: string): Promise<HonorDetail> {
  const { data } = await httpClient.get<HonorDetail>(
    `/tutor/honor/${encodeURIComponent(monthParam)}`
  )
  return withProofUrls(data)
}

export const tutorHonorQuery = (monthParam: string) =>
  queryOptions({
    queryKey: ["honor", "tutor", "rincian", monthParam],
    queryFn: () => getTutorHonor(monthParam),
  })

/*
 * Konfirmasi diterima, atau laporkan selisih (`note` wajib bila
 * received = false; BE memberi tahu pengelola). Boleh diulang: konfirmasi
 * terakhir yang berlaku. Kembalikan rincian terbaru.
 */
export async function confirmTutorHonor(
  monthParam: string,
  input: HonorConfirmInput
): Promise<HonorDetail> {
  const note = input.note?.trim()
  const { data } = await httpClient.post<HonorDetail>(
    `/tutor/honor/${encodeURIComponent(monthParam)}/konfirmasi`,
    { received: input.received, ...(note && { note }) }
  )
  return withProofUrls(data)
}

export const isNotPaidError = (error: unknown) =>
  isApiError(error) && error.serverCode === "not_paid"
