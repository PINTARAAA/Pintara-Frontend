import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

import { daysUntilDue } from "@/features/tagihan/api"
import { formatDate, formatDayMonth } from "@/lib/format"
import type { Bill, PaymentMethod, PaymentStatus } from "@/types/tagihan"

/* "November 2026" */
export const formatPeriod = (date: Date) =>
  format(date, "MMMM yyyy", { locale: localeId })

/* Label status transaksi + warna teks (daftar riwayat & detail) */
export const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  menunggu: { label: "Menunggu", className: "text-secondary-text-label" },
  berhasil: { label: "Berhasil", className: "text-grayscale-text-caption" },
  kedaluwarsa: {
    label: "Kedaluwarsa",
    className: "text-grayscale-text-negative",
  },
  gagal: { label: "Gagal", className: "text-grayscale-text-negative" },
}

/* Nama metode ringkas untuk daftar: "Virtual Account BCA" → "VA BCA" */
export const shortMethod = (method: PaymentMethod) =>
  method === "Virtual Account BCA" ? "VA BCA" : method

/* "November" */
export const formatMonth = (date: Date) =>
  format(date, "MMMM", { locale: localeId })

/*
 * Keterangan jatuh tempo:
 *   short → "Jatuh tempo 10 Des · 16 hari lagi" (daftar)
 *   long  → "Jatuh tempo 10 Des 2026 · 16 hari lagi" (detail)
 */
export function formatDue(bill: Pick<Bill, "dueDate">, variant: "short" | "long") {
  const days = daysUntilDue(bill)
  const date =
    variant === "short" ? formatDayMonth(bill.dueDate) : formatDate(bill.dueDate)
  if (days < 0) return `Lewat jatuh tempo ${-days} hari (${formatDate(bill.dueDate)})`
  if (days === 0) return `Jatuh tempo hari ini (${date})`
  return `Jatuh tempo ${date} · ${days} hari lagi`
}
