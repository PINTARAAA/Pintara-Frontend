import { queryOptions } from "@tanstack/react-query"
import { format } from "date-fns"

import { httpClient, isApiError } from "@/lib/api"
import type {
  AttendanceOverview,
  AttendanceSession,
  LessonHistory,
} from "@/types/absensi"

export async function getAttendance(): Promise<AttendanceOverview> {
  const { data } = await httpClient.get<AttendanceOverview>("/wali/presensi")
  return data
}

export const attendanceQuery = () =>
  queryOptions({
    queryKey: ["absensi", "daftar"],
    queryFn: getAttendance,
  })

export async function getLessonHistory(
  studentId?: string,
  month?: Date
): Promise<LessonHistory> {
  const { data } = await httpClient.get<LessonHistory>("/wali/riwayat-les", {
    params: {
      ...(studentId && { siswa: studentId }),
      ...(month && { bulan: format(month, "yyyy-MM") }),
    },
  })
  return data
}

export const lessonHistoryQuery = (studentId?: string, month?: Date) =>
  queryOptions({
    queryKey: ["absensi", "riwayat-les", studentId ?? "default", month?.getTime() ?? "now"],
    queryFn: () => getLessonHistory(studentId, month),
  })

export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export const isAlreadyProcessedError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_processed"

export async function getSession(id: string): Promise<AttendanceSession> {
  const { data } = await httpClient.get<AttendanceSession>(
    `/wali/presensi/${encodeURIComponent(id)}`
  )
  return data
}

export const sessionQuery = (id: string) =>
  queryOptions({
    queryKey: ["absensi", "sesi", id],
    queryFn: () => getSession(id),
  })

export async function approveSession(id: string): Promise<AttendanceSession> {
  const { data } = await httpClient.post<AttendanceSession>(
    `/wali/presensi/${encodeURIComponent(id)}/setujui`
  )
  return data
}

export async function submitObjection(
  id: string,
  reason: string
): Promise<AttendanceSession> {
  const { data } = await httpClient.post<AttendanceSession>(
    `/wali/presensi/${encodeURIComponent(id)}/keberatan`,
    { reason: reason.trim() }
  )
  return data
}

export async function submitReview(
  id: string,
  review: { rating: number; comment: string }
): Promise<AttendanceSession> {
  const comment = review.comment.trim()
  const { data } = await httpClient.post<AttendanceSession>(
    `/wali/presensi/${encodeURIComponent(id)}/ulasan`,
    { rating: review.rating, ...(comment && { comment }) }
  )
  return data
}
