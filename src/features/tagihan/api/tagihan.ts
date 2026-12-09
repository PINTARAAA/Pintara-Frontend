import { queryOptions } from "@tanstack/react-query"
import { differenceInCalendarDays, startOfDay } from "date-fns"

import { httpClient, isApiError, queryKeys, resolveFileUrl } from "@/lib/api"
import type {
  Bill,
  BillsOverview,
  BillStatus,
  Payment,
  PaymentResult,
  ReceiptFile,
} from "@/types/tagihan"

export const remainingOf = (bill: Pick<Bill, "total" | "paid">) =>
  Math.max(bill.total - bill.paid, 0)

export function statusOf(bill: Pick<Bill, "total" | "paid">): BillStatus {
  if (bill.paid >= bill.total) return "lunas"
  return bill.paid > 0 ? "sebagian" : "belum_bayar"
}

export const daysUntilDue = (bill: Pick<Bill, "dueDate">, now = new Date()) =>
  differenceInCalendarDays(startOfDay(bill.dueDate), startOfDay(now))

export async function getBills(): Promise<BillsOverview> {
  const { data } = await httpClient.get<BillsOverview>("/wali/tagihan")
  return data
}

export const billsQuery = () =>
  queryOptions({ queryKey: queryKeys.tagihan.list, queryFn: getBills })

export async function getPayments(): Promise<Payment[]> {
  const { data } = await httpClient.get<Payment[]>("/wali/pembayaran")
  return data
}

export const paymentsQuery = () =>
  queryOptions({ queryKey: queryKeys.tagihan.payments, queryFn: getPayments })

export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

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

export const isPaymentConflictError = (error: unknown) =>
  isApiError(error) && error.serverCode === "payment_conflict"

export async function getBill(id: string): Promise<Bill> {
  const { data } = await httpClient.get<Bill>(
    `/wali/tagihan/${encodeURIComponent(id)}`
  )
  return data
}

export const billQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.tagihan.detail(id),
    queryFn: () => getBill(id),
  })

export async function createPayment(
  billId: string,
  amount: number,
  options: { simulateFailure?: boolean } = {}
): Promise<PaymentResult> {
  const { data } = await httpClient.post<PaymentResult>(
    `/wali/tagihan/${encodeURIComponent(billId)}/bayar`,
    {
      nominal: amount,
      ...(options.simulateFailure && { simulateFailure: true }),
    }
  )
  return data
}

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

export async function getPaymentReceipt(trxId: string): Promise<ReceiptFile> {
  const { data } = await httpClient.get<ReceiptFile>(
    `/wali/pembayaran/${encodeURIComponent(trxId)}/kuitansi`
  )
  return { ...data, url: resolveFileUrl(data.url) }
}

export const paymentResultQuery = (trxId: string) =>
  queryOptions({
    queryKey: queryKeys.tagihan.paymentResult(trxId),
    queryFn: () => getPaymentResult(trxId),
  })
