import { queryOptions } from "@tanstack/react-query"
import { format } from "date-fns"

import type { ScheduleChangeInput } from "@/features/jadwal/schemas"
import { OPEN_STATUSES } from "@/lib/data/jadwal"
import { httpClient, isApiError } from "@/lib/api"
import type {
  ChangeConfirmationInput,
  ChangeRequest,
  RoutineDetail,
  WaliSchedule,
  WaliStopRequest,
} from "@/types/jadwal"
import type { StopRequest, StopRequestInput } from "@/types/jadwal-les"

/*
 * Jadwal Les & Perubahan Jadwal · Figma PINTARA → UI Screen → Wali Murid → W4
 *
 * Semua endpoint jadwal wali sudah memakai BE.
 */

export const isOpenRequest = (r: ChangeRequest) =>
  OPEN_STATUSES.includes(r.status)

/* ---------- Daftar jadwal ---------- */

/* Jadwal minggu ini, jadwal rutin, dan pengajuan terbuka untuk satu anak */
export async function getWaliSchedule(
  studentId?: string,
): Promise<WaliSchedule> {
  const { data } = await httpClient.get<WaliSchedule>("/wali/jadwal", {
    params: studentId ? { siswa: studentId } : undefined,
  })
  return data
}

export const waliScheduleQuery = (studentId?: string) =>
  queryOptions({
    queryKey: ["jadwal", "wali", studentId ?? "default"],
    queryFn: () => getWaliSchedule(studentId),
  })

/* ---------- Detail jadwal rutin ---------- */

/* 404 dari BE: jadwal/pengajuan tidak ada atau bukan milik pengguna ini */
export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

/* Jadwal rutin + sesi berikutnya + pengajuan terbuka; 404 bila bukan milik wali */
export async function getRoutine(id: string): Promise<RoutineDetail> {
  const { data } = await httpClient.get<RoutineDetail>(
    `/wali/jadwal/${encodeURIComponent(id)}`,
  )
  return data
}

export const routineQuery = (id: string) =>
  queryOptions({
    queryKey: ["jadwal", "rutin", id],
    queryFn: () => getRoutine(id),
  })

/* ---------- Pengajuan perubahan ---------- */

export async function getChangeRequest(id: string): Promise<ChangeRequest> {
  const { data } = await httpClient.get<ChangeRequest>(
    `/wali/pengajuan-jadwal/${encodeURIComponent(id)}`,
  )
  return data
}

export const changeRequestQuery = (id: string) =>
  queryOptions({
    queryKey: ["jadwal", "pengajuan", id],
    queryFn: () => getChangeRequest(id),
  })

/*
 * Konfirmasi wali atas pengajuan yang diajukan tutor (status konfirmasi_wali).
 * Setuju → jadwal baru diterapkan (disetujui); tolak → ditolak. 409
 * already_processed bila status sudah berubah, 409 schedule_conflict bila
 * jadwal baru bentrok.
 */
export async function confirmChangeRequest(
  id: string,
  input: ChangeConfirmationInput,
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    `/wali/pengajuan-jadwal/${encodeURIComponent(id)}/konfirmasi`,
    { approved: input.approved, ...(input.note?.trim() && { note: input.note.trim() }) },
  )
  return data
}

/* 409 schedule_conflict saat menyetujui/mengonfirmasi perubahan */
export const isChangeConflictError = (error: unknown) =>
  isApiError(error) && error.serverCode === "schedule_conflict"

/* Pengajuan masuk ke Pengelola (status ditinjau_pengelola) */
export async function submitScheduleChange(
  routineId: string,
  input: ScheduleChangeInput,
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    "/wali/pengajuan-jadwal",
    {
      routineId,
      scope: input.scope,
      day: input.day,
      startTime: input.startTime,
      reason: input.reason.trim(),
    },
  )
  return data
}

/* ---------- Berhenti / cuti les (temuan #49) ---------- */

/* Pengajuan masuk ke Pengelola; tanggal dikirim sebagai "YYYY-MM-DD" */
export async function submitStopRequest(
  routineId: string,
  input: StopRequestInput,
): Promise<StopRequest> {
  const { data } = await httpClient.post<StopRequest>(
    `/wali/jadwal/${encodeURIComponent(routineId)}/berhenti`,
    {
      type: input.type,
      effectiveFrom: format(input.effectiveFrom, "yyyy-MM-dd"),
      until:
        input.type === "cuti" && input.until
          ? format(input.until, "yyyy-MM-dd")
          : null,
      reason: input.reason.trim(),
    },
  )
  return data
}

/* 409 request_pending: masih ada pengajuan berhenti/cuti yang menunggu */
export const isStopRequestPendingError = (error: unknown) =>
  isApiError(error) && error.serverCode === "request_pending"

/* 409 already_processed: jadwal les sudah tidak aktif */
export const isRoutineInactiveError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_processed"

/*
 * Status pengajuan berhenti/cuti (lanjutan #49, TL-1 & TL-2). Terbaru dulu;
 * detail membalas 404 bila pengajuan bukan milik wali.
 */
export async function getStopRequests(
  studentId: string,
): Promise<WaliStopRequest[]> {
  const { data } = await httpClient.get<WaliStopRequest[]>(
    "/wali/pengajuan-berhenti",
    { params: { siswa: studentId } },
  )
  return data
}

export const stopRequestsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["jadwal", "berhenti", "siswa", studentId],
    queryFn: () => getStopRequests(studentId),
    enabled: !!studentId,
  })

export async function getStopRequest(id: string): Promise<WaliStopRequest> {
  const { data } = await httpClient.get<WaliStopRequest>(
    `/wali/pengajuan-berhenti/${encodeURIComponent(id)}`,
  )
  return data
}

export const stopRequestQuery = (id: string) =>
  queryOptions({
    queryKey: ["jadwal", "berhenti", id],
    queryFn: () => getStopRequest(id),
  })

/* Tampil di daftar: masih menunggu, atau diputuskan ≤ 14 hari lalu */
const RECENT_MS = 14 * 24 * 60 * 60 * 1000
export const isRecentStopRequest = (r: WaliStopRequest, now = Date.now()) =>
  r.status === "menunggu" ||
  (!!r.decidedAt && now - r.decidedAt.getTime() <= RECENT_MS)
