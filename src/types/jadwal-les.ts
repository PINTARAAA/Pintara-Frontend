import type { SessionTypeSummary } from "@/types/master-data"
import type { ChangeRequestForReview } from "@/types/jadwal"
import type { Offer } from "@/types/penawaran"

export type ScheduleSession = {
  subjectId: string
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
  subjectIds: string[]
  subjects: string[]
  sessionType: SessionTypeSummary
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
  subjectIds: string[]
  subjects: string[]
  sessionType: SessionTypeSummary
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

export type StopRequestType = "berhenti" | "cuti"
export type StopRequestStatus = "menunggu" | "disetujui" | "ditolak"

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

export type StopRoutine = {
  id: string
  subject: string
  weekday: number
  startTime: string
  durationMinutes: number
}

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
