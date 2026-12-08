import type { StatusOf } from "@/lib/constants"
import type { CredentialDelivery } from "@/types/manajemen-akun"

export type ConsultationStatus = StatusOf<"konsultasi">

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
  accountId?: string
  studentName?: string
  createdAt: Date
  updatedAt: Date
}

export type ConsultationUpdate = {
  status?: ConsultationStatus
  note?: string
}

export type ConsultationAccountResult = Consultation & {
  account: { id: string; username: string; email: string }
  credentialDelivery?: CredentialDelivery
}
