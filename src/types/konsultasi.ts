import type { StatusOf } from "@/lib/constants"
import type { CredentialDelivery } from "@/types/manajemen-akun"

/*
 * Konsultasi calon wali (temuan #44). Masuk dari formulir landing page
 * (POST /publik/konsultasi), lalu ditindaklanjuti pengelola:
 * baru → dihubungi → jadi_akun (akun wali dibuat) atau ditutup.
 */
export type ConsultationStatus = StatusOf<"konsultasi">

/* Bentuk dari GET /pengelola/konsultasi; field opsional dikirim "" bila kosong */
export type Consultation = {
  id: string
  parentName: string
  whatsapp: string
  email: string
  studentLevel: string
  subjects: string[]
  district: string
  message: string
  status: ConsultationStatus
  note?: string
  /* Ada setelah akun wali dibuat dari konsultasi ini */
  accountId?: string
  studentName?: string
  createdAt: Date
  updatedAt: Date
}

/* PATCH /pengelola/konsultasi/:id: hanya status dan catatan yang bisa diubah */
export type ConsultationUpdate = {
  status?: ConsultationStatus
  note?: string
}

/* POST /pengelola/konsultasi/:id/akun */
export type ConsultationAccountResult = Consultation & {
  account: { id: string; username: string; email: string }
  credentialDelivery?: CredentialDelivery
}
