import { queryOptions } from "@tanstack/react-query"
import { format } from "date-fns"

import { getErrorMessage, httpClient, isApiError } from "@/lib/api"
import type {
  CorrectionChanges,
  AttendanceErrorCode,
  AttendanceInput,
  AttendanceStatusOverview,
  TutorHistory,
  TutorSession,
  TutorSessionList,
} from "@/types/presensi"

export async function getTutorSessions(): Promise<TutorSessionList> {
  const { data } = await httpClient.get<TutorSessionList>("/tutor/presensi")
  return data
}

export const tutorSessionsQuery = () =>
  queryOptions({ queryKey: ["presensi", "daftar"], queryFn: getTutorSessions })

const monthParam = (month?: Date) =>
  month ? { bulan: format(month, "yyyy-MM") } : undefined

export async function getAttendanceStatus(
  month?: Date
): Promise<AttendanceStatusOverview> {
  const { data } = await httpClient.get<AttendanceStatusOverview>(
    "/tutor/presensi/status",
    { params: monthParam(month) }
  )
  return data
}

export const attendanceStatusQuery = (month?: Date) =>
  queryOptions({
    queryKey: ["presensi", "status", month?.getTime() ?? "now"],
    queryFn: () => getAttendanceStatus(month),
  })

export async function getTutorHistory(
  month?: Date,
  student?: string | null
): Promise<TutorHistory> {
  const { data } = await httpClient.get<TutorHistory>("/tutor/riwayat", {
    params: { ...monthParam(month), ...(student && { siswa: student }) },
  })
  return data
}

export const tutorHistoryQuery = (month?: Date, student?: string | null) =>
  queryOptions({
    queryKey: ["presensi", "riwayat", month?.getTime() ?? "now", student ?? "semua"],
    queryFn: () => getTutorHistory(month, student),
  })

export function attendanceErrorCode(error: unknown): AttendanceErrorCode | null {
  if (!isApiError(error)) return null
  return error.serverCode === "already_filled" ||
    error.serverCode === "not_started"
    ? error.serverCode
    : null
}

export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getTutorSession(id: string): Promise<TutorSession> {
  const { data } = await httpClient.get<TutorSession>(
    `/tutor/presensi/${encodeURIComponent(id)}`
  )
  return data
}

export const tutorSessionQuery = (id: string) =>
  queryOptions({
    queryKey: ["presensi", "sesi", id],
    queryFn: () => getTutorSession(id),
  })

export const DOC_ACCEPT = "image/jpeg,image/png,application/pdf"
export const DOC_MAX_BYTES = 5 * 1024 * 1024

export function validateDocumentation(file: File): string | null {
  const okType = DOC_ACCEPT.split(",").includes(file.type)
  if (!okType || file.size > DOC_MAX_BYTES) {
    return "Format tidak didukung. Gunakan JPG, PNG, atau PDF maks. 5 MB."
  }
  return null
}

export type UploadedDocumentation = { name: string; size: number; url: string }

const UPLOAD_TIMEOUT_MS = 120_000

export function uploadDocumentation(
  file: File,
  handlers: {
    onProgress: (percent: number) => void
    onDone: (uploaded: UploadedDocumentation) => void
    onError: (message: string) => void
  }
) {
  const controller = new AbortController()
  const form = new FormData()
  form.append("file", file)

  httpClient
    .post<UploadedDocumentation>("/tutor/dokumentasi", form, {
      signal: controller.signal,
      timeout: UPLOAD_TIMEOUT_MS,
      onUploadProgress: (event) => {
        if (event.total) {
          handlers.onProgress(Math.round((event.loaded / event.total) * 100))
        }
      },
    })
    .then(({ data }) => handlers.onDone(data))
    .catch((error: unknown) => {
      if (isApiError(error) && error.code === "canceled") return
      handlers.onError(getErrorMessage(error))
    })

  return () => controller.abort()
}

export async function submitAttendance(
  id: string,
  input: AttendanceInput
): Promise<TutorSession> {
  const body = input.held
    ? {
        held: true,
        actualStart: input.actualStart,
        actualEnd: input.actualEnd,
        studentPresent: true,
        topic: input.topic.trim(),
        notes: input.notes.trim(),
        ...(input.attachment && { attachment: input.attachment }),
      }
    : { held: false, cancelReason: input.cancelReason.trim() }
  const { data } = await httpClient.post<TutorSession>(
    `/tutor/presensi/${encodeURIComponent(id)}`,
    body
  )
  return data
}

const PRESENSI_CONFLICTS: Record<string, string> = {
  not_filled: "Presensi sesi ini belum diisi.",
  already_finalized: "Presensi sudah final dan tidak bisa dikoreksi lagi.",
  correction_pending: "Masih ada pengajuan koreksi yang menunggu keputusan Pengelola LBB.",
  not_objected: "Sesi ini tidak sedang dalam keberatan wali.",
  already_processed: "Keberatan sudah diputuskan Pengelola LBB.",
  already_filled: "Klarifikasi untuk sesi ini sudah dikirim.",
}

export function presensiConflictMessage(error: unknown): string | null {
  if (!isApiError(error) || !error.serverCode) return null
  return PRESENSI_CONFLICTS[error.serverCode] ?? null
}

export async function submitCorrection(
  id: string,
  input: { changes: CorrectionChanges; reason: string }
): Promise<TutorSession> {
  const { data } = await httpClient.post<TutorSession>(
    `/tutor/presensi/${encodeURIComponent(id)}/koreksi`,
    { changes: input.changes, reason: input.reason.trim() }
  )
  return data
}

export async function submitClarification(
  id: string,
  message: string
): Promise<TutorSession> {
  const { data } = await httpClient.post<TutorSession>(
    `/tutor/presensi/${encodeURIComponent(id)}/klarifikasi`,
    { message: message.trim() }
  )
  return data
}
