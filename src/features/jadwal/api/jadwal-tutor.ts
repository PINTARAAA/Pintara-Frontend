import { queryOptions } from "@tanstack/react-query"

import type { ScheduleChangeInput } from "@/features/jadwal/schemas"
import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  ChangeConfirmationInput,
  ChangeRequest,
  TutorSchedule,
  TutorScheduleDetail,
} from "@/types/jadwal"

export async function getTutorSchedule(week = 0): Promise<TutorSchedule> {
  const { data } = await httpClient.get<TutorSchedule>("/tutor/jadwal", {
    params: { minggu: week },
  })
  return data
}

export const tutorScheduleQuery = (week = 0) =>
  queryOptions({
    queryKey: queryKeys.jadwal.tutor(week),
    queryFn: () => getTutorSchedule(week),
  })

export async function getTutorScheduleSession(
  id: string
): Promise<TutorScheduleDetail> {
  const { data } = await httpClient.get<TutorScheduleDetail>(
    `/tutor/jadwal/${encodeURIComponent(id)}`
  )
  return data
}

export const tutorScheduleSessionQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.tutorSession(id),
    queryFn: () => getTutorScheduleSession(id),
  })

export const isOpenChangeRequestError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_processed"

export async function submitTutorScheduleChange(
  routineId: string,
  input: ScheduleChangeInput
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    "/tutor/pengajuan-jadwal",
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

export async function getTutorChangeRequest(
  id: string
): Promise<ChangeRequest> {
  const { data } = await httpClient.get<ChangeRequest>(
    `/tutor/pengajuan-jadwal/${encodeURIComponent(id)}`
  )
  return data
}

export const tutorChangeRequestQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.jadwal.tutorChangeRequest(id),
    queryFn: () => getTutorChangeRequest(id),
  })

export async function confirmTutorChangeRequest(
  id: string,
  input: ChangeConfirmationInput
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    `/tutor/pengajuan-jadwal/${encodeURIComponent(id)}/konfirmasi`,
    {
      approved: input.approved,
      ...(input.note?.trim() && { note: input.note.trim() }),
    }
  )
  return data
}
