import type { BillItem, BillStatus } from "@/types/tagihan"
import type { Level } from "@/types/data-master"
import type { TutorSession } from "@/types/presensi"

export type HonorPaymentMethod = "tunai" | "transfer"

export type HonorPayment = {
  amount: number
  method: HonorPaymentMethod
  paidAt: Date
  proof: { name: string; size: number }
  recordedAt: Date
}

/* Satu cicilan honor (riwayat dari BE); `proof.url` bila berkas tersimpan */
export type HonorPaymentRecord = {
  id: string
  amount: number
  method: HonorPaymentMethod
  paidAt: Date
  proof: { name: string; size: number; url?: string }
  recordedAt: Date
}

export type HonorLine = {
  subject: string
  sessions: number
  rate: number
  amount: number
}

export type TutorHonor = {
  tutorId: string
  name: string
  shortName: string
  lines: HonorLine[]
  sessions: number
  total: number
  method: HonorPaymentMethod
  methodNote?: string
  /* Ringkasan kumulatif: amount = total dibayar, sisanya dari cicilan terakhir */
  payment?: HonorPayment
  /* Riwayat cicilan, terlama dulu */
  payments?: HonorPaymentRecord[]
  paidAmount?: number
}

export type HonorRecap =
  | {
      state: "belum_dihitung"
      months: Date[]
      month: Date
      final: number
      total: number
      tutorsWithoutRate: string[]
    }
  | {
      state: "dihitung"
      months: Date[]
      month: Date
      calculatedAt: Date
      total: number
      sessions: number
      paid: { amount: number; tutors: number }
      unpaid: { amount: number; tutors: number }
      unpaidHonors: TutorHonor[]
      paidHonors: TutorHonor[]
      skipped: string[]
    }

export type HonorStatus = "lunas" | "sebagian" | "belum_bayar"

/* Konfirmasi tutor atas honor yang dibayarkan (temuan #50) */
export type HonorConfirmation = {
  received: boolean
  note?: string
  confirmedAt: Date
}

export type HonorDetail = TutorHonor & {
  /* BE mengirim "YYYY-MM"; API FE mengubahnya ke Date awal bulan */
  month: Date
  status: HonorStatus
  sessionList?: TutorSession[]
  /* null = tutor belum mengonfirmasi */
  confirmation?: HonorConfirmation | null
}

/* Satu baris di daftar honor tutor (GET /tutor/honor) */
export type TutorHonorSummary = {
  month: string
  total: number
  paidAmount: number
  status: HonorStatus
  sessions: number
  confirmedAt: Date | null
}

export type HonorConfirmInput = { received: boolean; note?: string }

export type HonorPaymentInput = {
  method: HonorPaymentMethod
  paidAt: Date
  amount: number
  /* Dikirim sebagai file multipart `proof` */
  proof: File
}

export type BillPaymentMethod =
  | "QRIS"
  | "VA BCA"
  | "GoPay"
  | "Tunai di LBB"
  | "Transfer bank"
  /* Transaksi payment gateway yang kanalnya belum dipilih wali */
  | "Midtrans"

export type BillPayment = {
  id: string
  amount: number
  method: BillPaymentMethod
  /* "menunggu": transaksi Midtrans dibuat, wali belum membayar */
  status: "menunggu" | "berhasil" | "kedaluwarsa" | "gagal"
  createdAt: Date
  manual?: { proof?: { name: string; size: number; url?: string } }
  /* Bukti pembayaran manual yang tersimpan (url bisa relatif ke BE) */
  proof?: { name: string; url: string }
  /* Field gateway (opsional; tidak ada pada transaksi lama/manual) */
  source?: "aplikasi" | "pengelola"
  provider?: "mock" | "midtrans"
  /* Kanal Midtrans, mis. qris, bca_va, gopay */
  channel?: string
  /* Batas waktu transaksi menunggu */
  expiresAt?: Date
}

export type StudentBill = {
  id: string
  number: string
  studentName: string
  guardianName: string
  period: Date
  dueDate: Date
  items: BillItem[]
  payments: BillPayment[]
}

export type ManualMethod = "Tunai di LBB" | "Transfer bank"

export type FinanceSummary =
  | { state: "kosong"; months: Date[]; month: Date }
  | {
      state: "ada"
      months: Date[]
      month: Date
      bills: {
        total: number
        count: number
        lunas: number
        sebagian: number
        belum: number
      }
      payments: { received: number; transactions: number; failed: number }
      honor: {
        total: number
        sessions: number
        tutors: number
        calculated: boolean
      }
      honorPaid: { amount: number; tutors: number }
      institutionShare: number
    }

export type StudentBillRow = {
  id: string
  studentName: string
  sessions: number
  dueDate: Date
  total: number
  remaining: number
  status: BillStatus
}

export type StudentBillList = {
  months: Date[]
  month: Date
  /* Kapan tagihan periode ini terakhir diterbitkan; null bila belum (#42) */
  generatedAt: Date | null
  total: number
  paid: number
  remaining: number
  unpaid: StudentBillRow[]
  partial: StudentBillRow[]
  paidOff: StudentBillRow[]
}

export type ManualPaymentInput = {
  amount: number
  paidAt: Date
  method: ManualMethod
  /* Berkas bukti (opsional), dikirim sebagai multipart `proof` */
  proof?: File
}

export type ReportType = "ringkasan" | "tagihan" | "honor" | "lengkap"
export type ReportFormat = "pdf" | "xlsx"

export type ReportInput = {
  month: Date
  type: ReportType
  format: ReportFormat
}

export type ReportFile = {
  name: string
  size: number
  url: string
}

/*
 * Tarif per sesi ke wali (temuan #42). `subject` null = berlaku untuk semua
 * mapel jenjang itu; baris dengan mapel menimpa tarif jenjang.
 */
export type Tariff = {
  level: Level
  subject: string | null
  pricePerSession: number
}

/* Alasan siswa dilewati saat tagihan diterbitkan */
export type IssueSkipReason = "sudah_ada" | "tidak_ada_sesi" | "tarif_belum_diisi"

/* POST /pengelola/tagihan/terbitkan */
export type IssueBillsResult = {
  month: string
  created: number
  skipped: { studentId: string; reason: IssueSkipReason }[]
  generatedAt?: Date
}
