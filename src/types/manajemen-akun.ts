import type { AccountStatus } from "@/types/data-master"

export type AccountRole = "wali" | "tutor" | "pengelola"

/*
 * Hasil pengiriman password sementara (temuan #36). Dikirim saat tambah
 * tutor/akun dan reset password; password-nya sendiri tidak pernah ikut.
 * `simulated` true bila penyedia email/WhatsApp belum dikonfigurasi BE
 * (BUG-06): status tetap "terkirim" padahal tidak ada pesan yang keluar.
 */
export type CredentialDelivery = {
  channel: "email" | "whatsapp"
  to: string
  status: "terkirim" | "gagal"
  simulated: boolean
  reason?: string
  logId?: string
}

export type Account = {
  id: string
  role: AccountRole
  name: string
  email: string
  username: string
  phone: string
  createdAt: Date
  lastLoginAt: Date | null
  status: AccountStatus
  studentIds: string[]
}

export type AccountRow = Pick<
  Account,
  "id" | "role" | "name" | "email" | "status"
> & { students: number }

export type AccountList = {
  counts: Record<AccountRole, number>
  items: AccountRow[]
}

export type LinkedStudent = {
  id: string
  name: string
  grade: string
  status: AccountStatus
}

export type AccountDetail = Account & { students: LinkedStudent[] }

export type AccountInput = {
  role: AccountRole
  name: string
  email: string
  username: string
  phone: string
  studentIds: string[]
}
