export type RegistrationStage =
  "menunggu_verifikasi" | "pencocokan_tutor" | "selesai" | "ditolak"

export type Registration = {
  id: string
  number: string
  studentName: string
  grade: string
  subjects: string[]
  days: string[]
  startTime: string
  stage: RegistrationStage
  submittedAt: Date
  verifiedAt?: Date
  match?: { tutorName: string; matchedAt: Date }
  firstSession?: { start: Date; confirmedAt: Date }
  rejection?: { reason: string; rejectedAt: Date }
  /* Usulan hari/jam lain dari pengelola (temuan #45) */
  scheduleProposal?: ScheduleProposal
}

/* Usulan jadwal saat tidak ada tutor yang cocok (temuan #45) */
export type ScheduleProposal = {
  days: string[]
  /* "HH.MM" */
  startTime: string
  note?: string
  status: "menunggu" | "diterima" | "ditolak"
  proposedAt: Date
  decidedAt?: Date
  /* Catatan wali saat menolak */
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

/* GET /wali/pendaftaran?status=berjalan */
export type RegistrationListResult = {
  registrations: Registration[]
  contact: RegistrationLbbContact
}
