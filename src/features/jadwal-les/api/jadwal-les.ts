import { queryOptions } from "@tanstack/react-query"
import { addDays, getDay, startOfDay } from "date-fns"

import { httpClient, isApiError, queryKeys } from "@/lib/api"
import { formatDateLong, formatDateRange, parseTime } from "@/lib/format"
import type { ChangeRequestForReview } from "@/types/jadwal"
import type {
  ChangeReview,
  Conflict,
  Pair,
  SaveScheduleInput,
  ScheduleBoard,
  ScheduleDraft,
  ScheduleSession,
  StopDecision,
  StopRequest,
  StopRequestDetail,
  StopRequestStatus,
} from "@/types/jadwal-les"
import { WEEKDAYS } from "@/lib/constants"

export const BUFFER_MINUTES = 15
export const DAYS = WEEKDAYS.slice(1).concat(WEEKDAYS[0]) as string[]

const minutes = (time: string) => {
  const { hours, minutes: m } = parseTime(time)
  return hours * 60 + m
}

export const formatRange = (s: Pick<ScheduleSession, "start" | "end">) =>
  `${s.start}–${s.end}`

export function formatSessions(sessions: ScheduleSession[]) {
  const sameTime = sessions.every(
    (s) => s.start === sessions[0].start && s.end === sessions[0].end
  )
  if (sameTime && sessions.length > 0) {
    return `${sessions.map((s) => s.day).join(" & ")} · ${formatRange(sessions[0])}`
  }
  return sessions.map((s) => `${s.day} ${s.start}`).join(" · ")
}

export function nextDate(day: string, from = new Date()) {
  const weekday = WEEKDAYS.indexOf(day as (typeof WEEKDAYS)[number])
  const base = addDays(startOfDay(from), 1)
  return addDays(base, (weekday - getDay(base) + 7) % 7)
}

export async function getScheduleBoard(): Promise<ScheduleBoard> {
  const { data } = await httpClient.get<ScheduleBoard>("/pengelola/jadwal")
  return data
}

export const scheduleBoardQuery = () =>
  queryOptions({
    queryKey: queryKeys.jadwalLes.board,
    queryFn: getScheduleBoard,
  })

export async function getScheduleDraft(
  offerId: string
): Promise<ScheduleDraft> {
  const { data } = await httpClient.get<ScheduleDraft>(
    `/pengelola/jadwal/draf/${encodeURIComponent(offerId)}`
  )
  return data
}

export const scheduleDraftQuery = (offerId: string) =>
  queryOptions({
    queryKey: queryKeys.jadwalLes.draft(offerId),
    queryFn: () => getScheduleDraft(offerId),
  })

export async function getPairDraft(pairId: string): Promise<ScheduleDraft> {
  const { data } = await httpClient.get<ScheduleDraft>(
    `/pengelola/jadwal/${encodeURIComponent(pairId)}`
  )
  return data
}

export const pairDraftQuery = (pairId: string) =>
  queryOptions({
    queryKey: queryKeys.jadwalLes.pair(pairId),
    queryFn: () => getPairDraft(pairId),
  })

export function scheduleConflictOf(error: unknown): Conflict | null {
  if (!isApiError(error) || error.serverCode !== "schedule_conflict") {
    return null
  }
  const conflict = (error.details as { conflict?: Conflict } | undefined)
    ?.conflict
  return conflict ?? null
}

export function suggestFreeSlot(other: ScheduleSession) {
  const latestEnd = minutes(other.start) - BUFFER_MINUTES
  const earliestStart = minutes(other.end) + BUFFER_MINUTES
  const fmt = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`
  return `selesai paling lambat ${fmt(latestEnd)} atau mulai ${fmt(earliestStart)}`
}

export async function saveSchedule(input: SaveScheduleInput): Promise<Pair> {
  const { draft, sessions, effectiveFrom } = input
  const { data } = await httpClient.put<Pair>("/pengelola/jadwal", {
    draft,
    sessions: sessions.map(({ subjectId, day, start, end }) => ({
      subjectId,
      day,
      start,
      end,
    })),
    effectiveFrom,
  })
  return data
}

export async function getChangeReview(
  requestId: string
): Promise<ChangeReview> {
  const { data } = await httpClient.get<ChangeReview>(
    `/pengelola/pengajuan-jadwal/${encodeURIComponent(requestId)}`
  )
  return data
}

export const changeReviewQuery = (requestId: string) =>
  queryOptions({
    queryKey: queryKeys.jadwalLes.changeReview(requestId),
    queryFn: () => getChangeReview(requestId),
  })

export async function reviewChangeRequest(
  requestId: string,
  approved: boolean
): Promise<ChangeRequestForReview> {
  const { data } = await httpClient.post<ChangeRequestForReview>(
    `/pengelola/pengajuan-jadwal/${encodeURIComponent(requestId)}`,
    { approved }
  )
  return data
}

export async function getStopRequests(
  status?: StopRequestStatus
): Promise<StopRequest[]> {
  const { data } = await httpClient.get<StopRequest[]>(
    "/pengelola/pengajuan-berhenti",
    { params: status ? { status } : undefined }
  )
  return data
}

export const stopRequestsQuery = (status?: StopRequestStatus) =>
  queryOptions({
    queryKey: queryKeys.jadwalLes.stopRequests(status),
    queryFn: () => getStopRequests(status),
  })

export async function getStopRequest(id: string): Promise<StopRequestDetail> {
  const { data } = await httpClient.get<StopRequestDetail>(
    `/pengelola/pengajuan-berhenti/${encodeURIComponent(id)}`
  )
  return data
}

export const stopRequestQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.jadwalLes.stopRequest(id),
    queryFn: () => getStopRequest(id),
  })

export const isStopRequestNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function decideStopRequest(
  id: string,
  input: StopDecision
): Promise<StopRequest> {
  const { data } = await httpClient.post<StopRequest>(
    `/pengelola/pengajuan-berhenti/${encodeURIComponent(id)}`,
    { decision: input.decision, note: input.note?.trim() || undefined }
  )
  return data
}

export const stopPeriod = (
  r: Pick<StopRequest, "type" | "effectiveFrom" | "until">
) =>
  r.type === "cuti" && r.until
    ? formatDateRange(r.effectiveFrom, r.until)
    : `Mulai ${formatDateLong(r.effectiveFrom)}`
