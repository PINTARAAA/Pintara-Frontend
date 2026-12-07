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

/*
 * Laporan Keuangan · Figma PINTARA → UI Screen → Pengelola LBB →
 * P8 · Laporan Keuangan
 *
 * Sudah memakai BE:
 *   getFinanceSummary(bulan)          → GET /pengelola/laporan-keuangan
 *   generateReport(input)             → POST /pengelola/laporan-keuangan/unduh
 *   getStudentBills(bulan)            → GET /pengelola/tagihan
 *   getStudentBill(id)                → GET /pengelola/tagihan/:id
 *   recordManualPayment(id, input)    → POST /pengelola/tagihan/:id/pembayaran
 *
 * Bagian lembaga = total tagihan siswa − total honor tutor pada periode itu.
 * Tambahkan ?unduh=gagal pada layar laporan untuk menguji "Gagal dibuat".
 */

/*
 * Pembayaran tagihan manual selalu tunai di LBB (kesepakatan tim: wali
 * membayar langsung ke pengelola). "Transfer bank" tetap ada di tipe
 * ManualMethod untuk riwayat lama.
 */
export const MANUAL_METHOD = "Tunai di LBB" satisfies ManualMethod

/* ---------- Turunan ---------- */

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

/*
 * Transaksi Midtrans wali yang masih berlangsung (status "menunggu" dan
 * belum lewat batas waktu). Selama ada, pembayaran manual tidak boleh
 * dicatat: BE belum membatalkan transaksi itu, sehingga bila wali tetap
 * menyelesaikannya dana tertarik dua kali (BE-1, .docs/api-docs.md).
 */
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

/* Periode yang bisa dipilih: bulan depan (masih kosong), bulan ini, bulan lalu */
export function availableMonths() {
  const current = startOfMonth(new Date())
  return [addMonths(current, 1), current, subMonths(current, 1)]
}

/* ---------- Ringkasan (layar Laporan Keuangan) ---------- */

/*
 * Ringkasan bulan tsb: tagihan & pembayaran siswa, honor tutor (dari rekap
 * P7 bila sudah dihitung; bila belum, estimasi BE dari presensi final),
 * bagian lembaga. state "kosong" bila belum ada tagihan.
 */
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

/* ---------- Daftar tagihan siswa ---------- */

/*
 * Tagihan siswa bulan tsb dikelompokkan: belum bayar & sebagian (sisa
 * terbesar dulu), lunas (urut nama).
 */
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

/* ---------- Rincian satu tagihan ---------- */

/* 404 dari BE (tagihan tidak ada) */
export const isReportNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

/* Rincian tagihan + semua transaksi (dari aplikasi wali & manual) */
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
    /*
     * Data harus segar karena wali bisa memulai pembayaran Midtrans kapan
     * saja: cek ulang tiap 10 detik selama ada transaksi menunggu, tiap 30
     * detik di luar itu.
     */
    refetchInterval: (query) =>
      query.state.data && pendingGatewayPayment(query.state.data)
        ? 10_000
        : 30_000,
  })

/* Unggahan bukti (maks. 5 MB) butuh waktu lebih lama dari batas umum 15 detik */
const UPLOAD_TIMEOUT_MS = 120_000

/*
 * Catat pembayaran yang diterima di luar aplikasi (mis. tunai). Bila ada bukti,
 * dikirim multipart dengan file `proof` (BE menyimpannya); tanpa bukti cukup
 * JSON. 400 bila nominal ≤ 0 atau melebihi sisa; wali mendapat notifikasi.
 */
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

/* ---------- Unduh laporan ---------- */

export const REPORT_TYPES: Record<ReportType, string> = {
  ringkasan: "Ringkasan keuangan",
  tagihan: "Tagihan & pembayaran siswa",
  honor: "Honor & pembayaran tutor",
  lengkap: "Lengkap (semua rincian)",
}

/*
 * BE menyusun file PDF/Excel, menyimpannya, lalu mengembalikan nama, ukuran,
 * dan URL relatif (/uploads/…) yang dijadikan absolut ke host BE.
 * simulateFailure (hanya development, ?unduh=gagal) tidak memanggil BE.
 */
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
    /* Menyusun laporan lengkap bisa lebih lama dari batas umum 15 detik */
    { timeout: 60_000 }
  )
  return { ...data, url: new URL(data.url, httpClient.defaults.baseURL).href }
}
