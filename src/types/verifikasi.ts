import type { Level } from "@/types/data-master"
import type { SessionTypeSummary } from "@/types/master-data"
import type { ScheduleProposal } from "@/types/pendaftaran"

export type { Level }

export type RegistrationStatus =
  "menunggu_verifikasi" | "terverifikasi" | "ditolak"

export type RejectReason =
  "di_luar_jangkauan" | "tutor_belum_tersedia" | "data_tidak_valid" | "lainnya"

export type PengelolaRegistration = {
  id: string
  number: string
  student: {
    name: string
    grade: string
    level: Level
    school: string
    address: string
    district?: string
    city?: string
    lat?: number | null
    lng?: number | null
  }
  parent: {
    name: string
    salutation: string
    whatsapp: string
    email: string
  }
  needs: {
    subjectIds: string[]
    subjects: string[]
    sessionType: SessionTypeSummary
    perWeek: number
    days: string[]
    startTime: string
    notes?: string
  }
  submittedAt: Date
  status: RegistrationStatus
  verifiedAt?: Date
  rejection?: { reason: RejectReason; message: string; at: Date }
  match?: { tutorId: string; tutorName: string; at: Date }
  declinedTutorIds?: string[]
  scheduleProposal?: ScheduleProposal
}

export type RegistrationList = {
  counts: Record<RegistrationStatus, number>
  items: PengelolaRegistration[]
}

export type RejectInput = { reason: RejectReason; message: string }
