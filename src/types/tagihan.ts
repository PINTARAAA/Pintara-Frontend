import type { StatusOf } from "@/lib/constants"

export type BillStatus = StatusOf<"pembayaran">

export type BillItem = { subject: string; sessions: number; unitPrice: number }

export type Bill = {
  id: string
  number: string
  studentName: string
  period: Date
  dueDate: Date
  items: BillItem[]
  total: number
  paid: number
}

export type PaymentMethod =
  | "QRIS"
  | "Virtual Account BCA"
  | "GoPay"
  /* Pembayaran yang dicatat pengelola */
  | "Tunai di LBB"
  | "Transfer bank"
export type PaymentStatus = "berhasil" | "kedaluwarsa" | "gagal"

export type Payment = {
  id: string
  billId: string
  billPeriod: Date
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  createdAt: Date
  /*
   * Field di bawah diminta ke BE (temuan #54) dan belum dikirim; layar
   * Detail Pembayaran menampilkannya bila ada.
   */
  /* Nomor transaksi untuk ditampilkan; cadangan: id */
  number?: string
  studentName?: string
  /* Waktu pembayaran diterima; cadangan: createdAt */
  paidAt?: Date | null
  /* Dibayar wali di aplikasi atau dicatat pengelola */
  source?: "aplikasi" | "pengelola"
  /* Sisa tagihan setelah transaksi ini */
  balanceAfter?: number
  /* Bukti pembayaran manual; url sudah absolut setelah withProofUrl */
  proof?: { name: string; url: string }
}

export type BillsOverview = {
  priority: Bill | null
  others: Bill[]
  unreadNotifications: number
}

export type PaymentResult = {
  payment: Payment
  bill: Bill
}
