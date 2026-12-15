import type { SessionTypeSummary } from "@/types/master-data"

export type RegistrationStage =
  "menunggu_verifikasi" | "pencocokan_tutor" | "selesai" | "ditolak"

export type Registration = {
  id: string
  number: string
  studentName: string
  grade: string
  subjectIds: string[]
  subjects: string[]
  sessionType: SessionTypeSummary
  days: string[]
  startTime: string
  stage: RegistrationStage
  submittedAt: Date
  verifiedAt?: Date
  match?: { tutorName: string; matchedAt: Date }
  firstSession?: { start: Date; confirmedAt: Date }
  rejection?: { reason: string; rejectedAt: Date }
  scheduleProposal?: ScheduleProposal
}

export type ScheduleProposal = {
  days: string[]
  startTime: string
  note?: string
  status: "menunggu" | "diterima" | "ditolak"
  proposedAt: Date
  decidedAt?: Date
  decisionNote?: string
}

export type RegistrationLbbContact = {
  name: string
  whatsapp: string
  display: string
}

export type PendaftaranDefaults = { parentName: string; parentPhone: string }

export type PendaftaranResult = {
  id: string
  registrationNumber: string
  submittedAt: Date
  studentName: string
}

export type RegistrationStatusResult = {
  registration: Registration | null
  contact: RegistrationLbbContact
}

export type RegistrationListResult = {
  registrations: Registration[]
  contact: RegistrationLbbContact
}
