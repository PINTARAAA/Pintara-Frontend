import { queryOptions } from "@tanstack/react-query"
import { addMonths, startOfMonth, subMonths } from "date-fns"

import { monthKey } from "@/features/keuangan/api/honor"
import { httpClient, isApiError } from "@/lib/api"
import type { BillStatus } from "@/types/tagihan"
import type {
  FinanceSummary,
  ManualMethod,
  ManualPaymentInput,
  ReportFile,
  ReportInput,
  ReportType,
  StudentBill,
  StudentBillList,
} from "@/types/keuangan"

export const MANUAL_METHOD = "Tunai di LBB" satisfies ManualMethod

export const billTotal = (bill: Pick<StudentBill, "items">) =>
  bill.items.reduce((sum, i) => sum + i.sessions * i.unitPrice, 0)

export const billPaid = (bill: Pick<StudentBill, "payments">) =>
  bill.payments
    .filter((p) => p.status === "berhasil")
    .reduce((sum, p) => sum + p.amount, 0)

export const billRemaining = (bill: Pick<StudentBill, "items" | "payments">) =>
  Math.max(billTotal(bill) - billPaid(bill), 0)

export const billSessions = (bill: Pick<StudentBill, "items">) =>
  bill.items.reduce((sum, i) => sum + i.sessions, 0)

export function pendingGatewayPayment(bill: Pick<StudentBill, "payments">) {
  const now = Date.now()
  return (
    bill.payments.find(
      (p) =>
        p.status === "menunggu" &&
        (!p.expiresAt || p.expiresAt.getTime() > now)
    ) ?? null
  )
}

export function billStatus(
  bill: Pick<StudentBill, "items" | "payments">
): BillStatus {
  const paid = billPaid(bill)
  if (paid >= billTotal(bill)) return "lunas"
  return paid > 0 ? "sebagian" : "belum_bayar"
}

export function availableMonths() {
  const current = startOfMonth(new Date())
  return [addMonths(current, 1), current, subMonths(current, 1)]
}

export async function getFinanceSummary(month?: Date): Promise<FinanceSummary> {
  const { data } = await httpClient.get<FinanceSummary>(
    "/pengelola/laporan-keuangan",
    { params: month ? { bulan: monthKey(month) } : undefined }
  )
  return data
}

export const financeSummaryQuery = (month?: Date) =>
  queryOptions({
    queryKey: ["laporan-keuangan", "ringkasan", month ? monthKey(month) : "now"],
    queryFn: () => getFinanceSummary(month),
  })

export async function getStudentBills(month?: Date): Promise<StudentBillList> {
  const { data } = await httpClient.get<StudentBillList>("/pengelola/tagihan", {
    params: month ? { bulan: monthKey(month) } : undefined,
  })
  return data
}

export const studentBillsQuery = (month?: Date) =>
  queryOptions({
    queryKey: ["laporan-keuangan", "tagihan", month ? monthKey(month) : "now"],
    queryFn: () => getStudentBills(month),
  })

export const isReportNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getStudentBill(id: string): Promise<StudentBill> {
  const { data } = await httpClient.get<StudentBill>(
    `/pengelola/tagihan/${encodeURIComponent(id)}`
  )
  return data
}

export const studentBillQuery = (id: string) =>
  queryOptions({
    queryKey: ["laporan-keuangan", "tagihan-detail", id],
    queryFn: () => getStudentBill(id),
    refetchInterval: (query) =>
      query.state.data && pendingGatewayPayment(query.state.data)
        ? 10_000
        : 30_000,
  })

const UPLOAD_TIMEOUT_MS = 120_000

export async function recordManualPayment(
  id: string,
  input: ManualPaymentInput,
  onProgress?: (percent: number) => void
): Promise<StudentBill> {
  const url = `/pengelola/tagihan/${encodeURIComponent(id)}/pembayaran`
  const fields = {
    amount: String(input.amount),
    paidAt: input.paidAt.toISOString(),
    method: input.method,
  }
  if (!input.proof) {
    const { data } = await httpClient.post<StudentBill>(url, {
      ...fields,
      amount: input.amount,
    })
    return data
  }
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.append(key, value)
  form.append("proof", input.proof)
  const { data } = await httpClient.post<StudentBill>(url, form, {
    timeout: UPLOAD_TIMEOUT_MS,
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    },
  })
  return data
}

export const REPORT_TYPES: Record<ReportType, string> = {
  ringkasan: "Ringkasan keuangan",
  tagihan: "Tagihan & pembayaran siswa",
  honor: "Honor & pembayaran tutor",
  lengkap: "Lengkap (semua rincian)",
}

export async function generateReport(
  input: ReportInput,
  options: { simulateFailure?: boolean } = {}
): Promise<ReportFile> {
  if (import.meta.env.DEV && options.simulateFailure) {
    throw new Error("Laporan gagal dibuat.")
  }
  const { data } = await httpClient.post<ReportFile>(
    "/pengelola/laporan-keuangan/unduh",
    { month: monthKey(input.month), type: input.type, format: input.format },
    { timeout: 60_000 }
  )
  return { ...data, url: new URL(data.url, httpClient.defaults.baseURL).href }
}
