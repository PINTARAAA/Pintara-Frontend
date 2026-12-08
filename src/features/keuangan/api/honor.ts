import { queryOptions } from "@tanstack/react-query"
import { format, startOfMonth } from "date-fns"

import { httpClient, isApiError } from "@/lib/api"
import { parseMonth } from "@/lib/format"
import type {
  HonorDetail,
  HonorPaymentInput,
  HonorRecap,
  HonorPaymentMethod,
} from "@/types/keuangan"

export const METHOD_LABEL: Record<HonorPaymentMethod, string> = {
  tunai: "Tunai di LBB",
  transfer: "Transfer",
}

const monthKey = (d: Date) => format(startOfMonth(d), "yyyy-MM")

export async function getHonorRecap(month?: Date): Promise<HonorRecap> {
  const { data } = await httpClient.get<HonorRecap>("/pengelola/honor", {
    params: month ? { bulan: monthKey(month) } : undefined,
  })
  return data
}

export const honorRecapQuery = (month?: Date) =>
  queryOptions({
    queryKey: ["honor", "rekap", month ? monthKey(month) : "now"],
    queryFn: () => getHonorRecap(month),
  })

export async function calculateHonor(
  month: Date
): Promise<{ tutors: number; total: number }> {
  const { data } = await httpClient.post<{ tutors: number; total: number }>(
    "/pengelola/honor/hitung",
    { bulan: monthKey(month) }
  )
  return data
}

export const isHonorNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export const withProofUrls = (detail: HonorDetail): HonorDetail => ({
  ...detail,
  month:
    typeof detail.month === "string"
      ? (parseMonth(detail.month) ?? detail.month)
      : detail.month,
  payments: detail.payments?.map((p) => ({
    ...p,
    proof: {
      ...p.proof,
      url: p.proof.url
        ? new URL(p.proof.url, httpClient.defaults.baseURL).href
        : undefined,
    },
  })),
})

export async function getHonorDetail(
  monthParam: string,
  tutorId: string
): Promise<HonorDetail> {
  const { data } = await httpClient.get<HonorDetail>(
    `/pengelola/honor/${encodeURIComponent(monthParam)}/${encodeURIComponent(tutorId)}`
  )
  return withProofUrls(data)
}

export const honorDetailQuery = (monthParam: string, tutorId: string) =>
  queryOptions({
    queryKey: ["honor", "rincian", monthParam, tutorId],
    queryFn: () => getHonorDetail(monthParam, tutorId),
  })

const UPLOAD_TIMEOUT_MS = 120_000

export async function recordHonorPayment(
  monthParam: string,
  tutorId: string,
  input: HonorPaymentInput,
  onProgress?: (percent: number) => void
): Promise<HonorDetail> {
  const form = new FormData()
  form.append("method", input.method)
  form.append("paidAt", input.paidAt.toISOString())
  form.append("amount", String(input.amount))
  form.append("proof", input.proof)
  const { data } = await httpClient.post<HonorDetail>(
    `/pengelola/honor/${encodeURIComponent(monthParam)}/${encodeURIComponent(tutorId)}/bayar`,
    form,
    {
      timeout: UPLOAD_TIMEOUT_MS,
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100))
        }
      },
    }
  )
  return withProofUrls(data)
}

export { monthKey }
