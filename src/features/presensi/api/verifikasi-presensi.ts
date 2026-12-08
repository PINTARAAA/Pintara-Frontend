import { queryOptions } from "@tanstack/react-query"
import { format, startOfMonth } from "date-fns"

import { httpClient } from "@/lib/api"
import type {
  AttendanceCorrection,
  CorrectionDecision,
  CorrectionStatus,
  FinalOverview,
  ObjectionResolution,
  TutorSession,
} from "@/types/presensi"

export const tutorShortName = (s: TutorSession) =>
  s.tutor ? s.tutor.name.split(" ").slice(0, 2).join(" ") : null

const monthBody = (month?: Date) =>
  month ? { bulan: format(month, "yyyy-MM") } : {}

export async function getFinalOverview(month?: Date): Promise<FinalOverview> {
  const { data } = await httpClient.get<FinalOverview>("/pengelola/presensi", {
    params: monthBody(month),
  })
  return data
}

export const finalOverviewQuery = (month?: Date) =>
  queryOptions({
    queryKey: [
      "presensi",
      "final",
      month ? startOfMonth(month).getTime() : "now",
    ],
    queryFn: () => getFinalOverview(month),
  })

export async function finalizeAttendance(month: Date): Promise<number> {
  const { data } = await httpClient.post<number>(
    "/pengelola/presensi/final",
    monthBody(month)
  )
  return data
}

export async function getObjection(sessionId: string): Promise<TutorSession> {
  const { data } = await httpClient.get<TutorSession>(
    `/pengelola/presensi/${encodeURIComponent(sessionId)}/keberatan`
  )
  return data
}

export const objectionQuery = (sessionId: string) =>
  queryOptions({
    queryKey: ["presensi", "keberatan", sessionId],
    queryFn: () => getObjection(sessionId),
  })

export async function reviewObjection(
  sessionId: string,
  input: ObjectionResolution
): Promise<TutorSession> {
  const body = input.corrected
    ? {
        corrected: true,
        actualStart: input.actualStart,
        actualEnd: input.actualEnd,
        note: input.note.trim(),
      }
    : { corrected: false, note: input.note.trim() }
  const { data } = await httpClient.post<TutorSession>(
    `/pengelola/presensi/${encodeURIComponent(sessionId)}/keberatan`,
    body
  )
  return data
}

export async function getCorrections(
  status?: CorrectionStatus
): Promise<AttendanceCorrection[]> {
  const { data } = await httpClient.get<AttendanceCorrection[]>(
    "/pengelola/koreksi-presensi",
    { params: status ? { status } : {} }
  )
  return data
}

export const correctionsQuery = (status?: CorrectionStatus) =>
  queryOptions({
    queryKey: ["presensi", "koreksi", status ?? "semua"],
    queryFn: () => getCorrections(status),
  })

export async function getCorrection(id: string): Promise<AttendanceCorrection> {
  const { data } = await httpClient.get<AttendanceCorrection>(
    `/pengelola/koreksi-presensi/${encodeURIComponent(id)}`
  )
  return data
}

export const correctionQuery = (id: string) =>
  queryOptions({
    queryKey: ["presensi", "koreksi", "detail", id],
    queryFn: () => getCorrection(id),
  })

export async function decideCorrection(
  id: string,
  input: CorrectionDecision
): Promise<AttendanceCorrection> {
  const { data } = await httpClient.post<AttendanceCorrection>(
    `/pengelola/koreksi-presensi/${encodeURIComponent(id)}`,
    { decision: input.decision, ...(input.note?.trim() && { note: input.note.trim() }) }
  )
  return data
}
