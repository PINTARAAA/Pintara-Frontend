import { queryOptions } from "@tanstack/react-query"

import type { RegistrationEditInput } from "@/features/verifikasi/schemas"
import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  Level,
  PengelolaRegistration,
  RegistrationList,
  RegistrationStatus,
  RejectInput,
} from "@/types/verifikasi"

export const canReject = (r: PengelolaRegistration) =>
  r.status === "menunggu_verifikasi" ||
  (r.status === "terverifikasi" && !r.match)

export const needsTutor = (r: PengelolaRegistration) =>
  r.status === "terverifikasi" && !r.match

export const gradeLabel = (s: PengelolaRegistration["student"]) =>
  `Kelas ${s.grade} ${s.level}`

export const isNotFoundError = (error: unknown) =>
  (isApiError(error) && error.code === "not_found") ||
  error instanceof NotFoundError

export const isAlreadyProcessedError = (error: unknown) =>
  (isApiError(error) && error.serverCode === "already_processed") ||
  error instanceof AlreadyProcessedError

export async function getRegistrations(filter: {
  status?: RegistrationStatus
  query?: string
  level?: Level
}): Promise<RegistrationList> {
  const q = filter.query?.trim()
  const { data } = await httpClient.get<RegistrationList>(
    "/pengelola/pendaftaran",
    {
      params: {
        ...(filter.status && { status: filter.status }),
        ...(q && { q }),
        ...(filter.level && { level: filter.level }),
      },
    }
  )
  return data
}

export const registrationsQuery = (filter: {
  status?: RegistrationStatus
  query?: string
  level?: Level
}) =>
  queryOptions({
    queryKey: queryKeys.verifikasi.list(filter),
    queryFn: () => getRegistrations(filter),
  })

export async function getRegistration(
  id: string
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.get<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}`
  )
  return data
}

export const registrationQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.verifikasi.detail(id),
    queryFn: () => getRegistration(id),
  })

export async function verifyRegistration(
  id: string
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.post<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}/verifikasi`
  )
  return data
}

export async function updateRegistration(
  id: string,
  input: RegistrationEditInput
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.put<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}`,
    {
      studentName: input.studentName.trim(),
      grade: input.grade,
      school: input.school.trim(),
      address: input.address.trim(),
      lat: input.lat,
      lng: input.lng,
      parentName: input.parentName.trim(),
      parentSalutation: input.parentSalutation,
      parentPhone: input.parentPhone.trim(),
      subjectIds: input.subjectIds,
      sessionTypeId: input.sessionTypeId,
      days: input.days,
      startTime: input.startTime,
      frequency: input.frequency,
      notes: input.notes.trim(),
    }
  )
  return data
}

export async function rejectRegistration(
  id: string,
  input: RejectInput
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.post<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}/tolak`,
    { reason: input.reason, message: input.message.trim() }
  )
  return data
}

export class NotFoundError extends Error {
  constructor() {
    super("Pendaftaran tidak ditemukan.")
    this.name = "NotFoundError"
  }
}

export class AlreadyProcessedError extends Error {
  constructor() {
    super("Pendaftaran sudah diproses.")
    this.name = "AlreadyProcessedError"
  }
}
