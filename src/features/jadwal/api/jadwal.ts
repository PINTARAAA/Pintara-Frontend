import { queryOptions } from "@tanstack/react-query"
import { format } from "date-fns"

import type { ScheduleChangeInput } from "@/features/jadwal/schemas"
import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  ChangeConfirmationInput,
  ChangeRequest,
  RoutineDetail,
  WaliSchedule,
  WaliStopRequest,
} from "@/types/jadwal"
import type { StopRequest, StopRequestInput } from "@/types/jadwal-les"
import { OPEN_STATUSES } from "@/features/jadwal/lib"

export const isOpenRequest = (r: ChangeRequest) =>
  OPEN_STATUSES.includes(r.status)

export async function getWaliSchedule(
  studentId?: string
): Promise<WaliSchedule> {
  const { data } = await httpClient.get<WaliSchedule>("/wali/jadwal", {
    params: studentId ? { siswa: studentId } : undefined,
  })
  return data
}

export const waliScheduleQuery = (studentId?: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.wali(studentId),
    queryFn: () => getWaliSchedule(studentId),
  })

export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getRoutine(id: string): Promise<RoutineDetail> {
  const { data } = await httpClient.get<RoutineDetail>(
    `/wali/jadwal/${encodeURIComponent(id)}`
  )
  return data
}

export const routineQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.routine(id),
    queryFn: () => getRoutine(id),
  })

export async function getChangeRequest(id: string): Promise<ChangeRequest> {
  const { data } = await httpClient.get<ChangeRequest>(
    `/wali/pengajuan-jadwal/${encodeURIComponent(id)}`
  )
  return data
}

export const changeRequestQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.changeRequest(id),
    queryFn: () => getChangeRequest(id),
  })

export async function confirmChangeRequest(
  id: string,
  input: ChangeConfirmationInput
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    `/wali/pengajuan-jadwal/${encodeURIComponent(id)}/konfirmasi`,
    {
      approved: input.approved,
      ...(input.note?.trim() && { note: input.note.trim() }),
    }
  )
  return data
}

export const isChangeConflictError = (error: unknown) =>
  isApiError(error) && error.serverCode === "schedule_conflict"

export async function submitScheduleChange(
  routineId: string,
  input: ScheduleChangeInput
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    "/wali/pengajuan-jadwal",
    {
      routineId,
      scope: input.scope,
      day: input.day,
      startTime: input.startTime,
      reason: input.reason.trim(),
    }
  )
  return data
}

export async function submitStopRequest(
  routineId: string,
  input: StopRequestInput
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
    }
  )
  return data
}

export const isStopRequestPendingError = (error: unknown) =>
  isApiError(error) && error.serverCode === "request_pending"

export const isRoutineInactiveError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_processed"

export async function getStopRequests(
  studentId: string
): Promise<WaliStopRequest[]> {
  const { data } = await httpClient.get<WaliStopRequest[]>(
    "/wali/pengajuan-berhenti",
    { params: { siswa: studentId } }
  )
  return data
}

export const stopRequestsQuery = (studentId: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.stopRequests(studentId),
    queryFn: () => getStopRequests(studentId),
    enabled: !!studentId,
  })

export async function getStopRequest(id: string): Promise<WaliStopRequest> {
  const { data } = await httpClient.get<WaliStopRequest>(
    `/wali/pengajuan-berhenti/${encodeURIComponent(id)}`
  )
  return data
}

export const stopRequestQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.stopRequest(id),
    queryFn: () => getStopRequest(id),
  })

const RECENT_MS = 14 * 24 * 60 * 60 * 1000
export const isRecentStopRequest = (r: WaliStopRequest, now = Date.now()) =>
  r.status === "menunggu" ||
  (!!r.decidedAt && now - r.decidedAt.getTime() <= RECENT_MS)
