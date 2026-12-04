import type { ChangeRequestForReview } from "@/types/jadwal"
import type { Offer } from "@/types/penawaran"

export type ScheduleSession = {
  subject: string
  day: string
  start: string
  end: string
}

export type Pair = {
  id: string
  student: { name: string; grade: string; level: string }
  parentName: string
  tutor: { id: string; name: string; shortName: string }
  subjects: string[]
  sessions: ScheduleSession[]
  effectiveFrom: Date
  offerId?: string
}

export type ScheduleBoard = {
  toSchedule: Offer[]
  requests: ChangeRequestForReview[]
  active: Pair[]
}

export type ScheduleDraft = {
  pairId?: string
  offerId?: string
  student: Pair["student"]
  parentName: string
  tutor: Pair["tutor"]
  subjects: string[]
  requested?: string
  sessions: ScheduleSession[]
  effectiveFrom: Date
}

export type Conflict = {
  index: number
  with: "tutor" | "siswa" | "sesi"
  other: ScheduleSession & { studentName?: string; tutorName?: string }
}

export type SaveScheduleInput = {
  draft: ScheduleDraft
  sessions: ScheduleSession[]
  effectiveFrom: Date
}

export type ChangeReview = {
  request: ChangeRequestForReview
  pair?: Pair
  fromSession: ScheduleSession
  toSession: ScheduleSession
  conflict: Conflict | null
}

/* ---------- Berhenti / cuti les (temuan #49) ---------- */

export type StopRequestType = "berhenti" | "cuti"
export type StopRequestStatus = "menunggu" | "disetujui" | "ditolak"

/* Bentuk dari GET /pengelola/pengajuan-berhenti; wali menerima subset-nya */
export type StopRequest = {
  id: string
  studentId?: string
  studentName: string
  tutorName?: string
  pairId: string
  type: StopRequestType
  effectiveFrom: Date
  until: Date | null
  reason: string
  status: StopRequestStatus
  submittedAt: Date
  decidedAt?: Date | null
  note?: string | null
}

/* Jadwal rutin pasangan les yang terkena pengajuan; weekday 0 = Minggu */
export type StopRoutine = {
  id: string
  subject: string
  weekday: number
  startTime: string
  durationMinutes: number
}

/* GET /pengelola/pengajuan-berhenti/:id (TL-3): item daftar + jadwal rutin */
export type StopRequestDetail = StopRequest & { routines: StopRoutine[] }

export type StopRequestInput = {
  type: StopRequestType
  effectiveFrom: Date
  until: Date | null
  reason: string
}

export type StopDecision = {
  decision: "setujui" | "tolak"
  note?: string
}
