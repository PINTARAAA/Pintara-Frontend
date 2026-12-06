import { queryOptions } from "@tanstack/react-query"
import { differenceInCalendarDays, startOfDay } from "date-fns"

import { httpClient, isApiError, resolveFileUrl } from "@/lib/api"
import type {
  Bill,
  BillsOverview,
  BillStatus,
  Payment,
  PaymentResult,
  ReceiptFile,
} from "@/types/tagihan"

/*
 * Tagihan & Pembayaran · Figma PINTARA → UI Screen → Wali Murid → W6
 *
 * Sudah memakai BE:
 *   getBills()               → GET /wali/tagihan
 *   getBill(id)              → GET /wali/tagihan/:id
 *   createPayment(id, nominal) → POST /wali/tagihan/:id/bayar
 *   getPayments()            → GET /wali/pembayaran
 *   getPaymentResult(trxId)  → GET /wali/pembayaran/:trxId
 *   getPaymentReceipt(trxId) → GET /wali/pembayaran/:trxId/kuitansi
 *
 * BE langsung mencatat pembayaran. Tambahkan ?hasil=gagal pada halaman
 * bayar (mode development) untuk menguji "Pembayaran gagal".
 */

/* ---------- Turunan ---------- */

export const remainingOf = (bill: Pick<Bill, "total" | "paid">) =>
  Math.max(bill.total - bill.paid, 0)

export function statusOf(bill: Pick<Bill, "total" | "paid">): BillStatus {
  if (bill.paid >= bill.total) return "lunas"
  return bill.paid > 0 ? "sebagian" : "belum_bayar"
}

/* Selisih hari ke jatuh tempo: negatif = sudah lewat */
export const daysUntilDue = (bill: Pick<Bill, "dueDate">, now = new Date()) =>
  differenceInCalendarDays(startOfDay(bill.dueDate), startOfDay(now))

/* ---------- Daftar ---------- */

/* Tagihan belum lunas semua anak, urut jatuh tempo terdekat (dari BE) */
export async function getBills(): Promise<BillsOverview> {
  const { data } = await httpClient.get<BillsOverview>("/wali/tagihan")
  return data
}

export const billsQuery = () =>
  queryOptions({ queryKey: ["tagihan", "daftar"], queryFn: getBills })

/* Riwayat transaksi semua tagihan wali, terbaru dulu (dari BE) */
export async function getPayments(): Promise<Payment[]> {
  const { data } = await httpClient.get<Payment[]>("/wali/pembayaran")
  return data
}

export const paymentsQuery = () =>
  queryOptions({ queryKey: ["tagihan", "pembayaran"], queryFn: getPayments })

/* ---------- Detail ---------- */

/* 404 dari BE (tagihan tidak ada / milik wali lain) */
export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

/*
 * 409 payment_pending: tagihan masih punya transaksi Midtrans "menunggu"
 * dengan nominal berbeda (mis. setelah pengelola mencatat pembayaran
 * sebagian). `details.payment` berisi transaksi itu; null bila bukan kasus ini.
 */
export function pendingPaymentOf(
  error: unknown
): { id: string; billId: string } | null {
  if (!isApiError(error) || error.serverCode !== "payment_pending") return null
  const payment = (error.details as { payment?: Record<string, unknown> })
    ?.payment
  if (typeof payment?.id !== "string" || typeof payment.billId !== "string")
    return null
  return { id: payment.id, billId: payment.billId }
}

/* 409 payment_conflict: transaksi tagihan sedang diproses bersamaan */
export const isPaymentConflictError = (error: unknown) =>
  isApiError(error) && error.serverCode === "payment_conflict"

export async function getBill(id: string): Promise<Bill> {
  const { data } = await httpClient.get<Bill>(
    `/wali/tagihan/${encodeURIComponent(id)}`
  )
  return data
}

export const billQuery = (id: string) =>
  queryOptions({ queryKey: ["tagihan", "detail", id], queryFn: () => getBill(id) })

/* ---------- Pembayaran ---------- */

/*
 * BE langsung mencatat transaksi berhasil, atau kedaluwarsa bila
 * simulateFailure. 400 bila nominal ≤ 0 atau melebihi sisa.
 */
export async function createPayment(
  billId: string,
  amount: number,
  options: { simulateFailure?: boolean } = {}
): Promise<PaymentResult> {
  const { data } = await httpClient.post<PaymentResult>(
    `/wali/tagihan/${encodeURIComponent(billId)}/bayar`,
    { nominal: amount, ...(options.simulateFailure && { simulateFailure: true }) }
  )
  return data
}

/*
 * Satu transaksi + tagihannya: halaman hasil bayar dan Detail Pembayaran.
 * trxId = nomor TRX-… (atau id transaksi); 404 bila bukan milik wali.
 */
export async function getPaymentResult(trxId: string): Promise<PaymentResult> {
  const { data } = await httpClient.get<PaymentResult>(
    `/wali/pembayaran/${encodeURIComponent(trxId)}`
  )
  const { proof } = data.payment
  return proof?.url
    ? {
        ...data,
        payment: {
          ...data.payment,
          proof: { ...proof, url: resolveFileUrl(proof.url) },
        },
      }
    : data
}

/*
 * Kuitansi PDF satu transaksi (temuan #54). BE membuat file baru di setiap
 * permintaan, jadi dipanggil hanya saat wali menekan Unduh Kuitansi.
 * url relatif (/uploads/…) dijadikan absolut ke host BE.
 */
export async function getPaymentReceipt(trxId: string): Promise<ReceiptFile> {
  const { data } = await httpClient.get<ReceiptFile>(
    `/wali/pembayaran/${encodeURIComponent(trxId)}/kuitansi`
  )
  return { ...data, url: resolveFileUrl(data.url) }
}

export const paymentResultQuery = (trxId: string) =>
  queryOptions({
    queryKey: ["tagihan", "hasil", trxId],
    queryFn: () => getPaymentResult(trxId),
  })
