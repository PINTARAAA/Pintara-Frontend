import { queryOptions } from "@tanstack/react-query"

import { putAvatar, type AvatarUploadResult } from "@/features/akun/api/foto"
import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  AccountStatus,
  Level,
  MasterFilter,
  Student,
  StudentRow,
  Tutor,
  TutorInput,
  TutorRow,
} from "@/types/data-master"
import type { CredentialDelivery } from "@/types/manajemen-akun"
import { DAYS, LEVEL_GRADES, LEVELS } from "@/lib/constants"

function joinOrdered(values: readonly string[], order: readonly string[]) {
  const sorted = [...values].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const idx = sorted.map((v) => order.indexOf(v))
  const contiguous = idx.every((n, i) => i === 0 || n === idx[i - 1] + 1)
  if (sorted.length > 2 && contiguous) {
    return `${sorted[0]}–${sorted[sorted.length - 1]}`
  }
  if (sorted.length === 2 && contiguous && order === LEVELS) {
    return `${sorted[0]}–${sorted[1]}`
  }
  return sorted.join(", ")
}

export const formatDays = (days: readonly string[]) => joinOrdered(days, DAYS)
export const formatLevels = (levels: readonly Level[]) =>
  joinOrdered(levels, LEVELS)
export const formatLevelsLong = (levels: readonly Level[]) =>
  levels.length === 1
    ? `${levels[0]} (${LEVEL_GRADES[levels[0]]})`
    : formatLevels(levels)

export const initialsOf = (name: string) =>
  name
    .replace(/^Kak\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")

const filterParams = (filter: MasterFilter) => {
  const query = filter.query?.trim()
  return {
    ...(query && { query }),
    ...(filter.subject && { subject: filter.subject }),
    ...(filter.district && { district: filter.district }),
    ...(filter.status && { status: filter.status }),
  }
}

export async function getTutors(
  filter: MasterFilter = {}
): Promise<TutorRow[]> {
  const { data } = await httpClient.get<TutorRow[]>("/pengelola/tutor", {
    params: filterParams(filter),
  })
  return data
}

export const tutorsQuery = (filter: MasterFilter) =>
  queryOptions({
    queryKey: queryKeys.dataMaster.tutors(filter),
    queryFn: () => getTutors(filter),
  })

export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getTutor(id: string): Promise<Tutor> {
  const { data } = await httpClient.get<Tutor>(
    `/pengelola/tutor/${encodeURIComponent(id)}`
  )
  return data
}

export const tutorQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.dataMaster.tutor(id),
    queryFn: () => getTutor(id),
  })

export function uploadTutorPhoto(
  id: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<AvatarUploadResult> {
  return putAvatar(
    `/pengelola/tutor/${encodeURIComponent(id)}/foto`,
    file,
    onProgress
  )
}

export const isDuplicateEmailError = (error: unknown) =>
  isApiError(error) &&
  error.serverCode === "duplicate_field" &&
  (error.details as { field?: unknown } | undefined)?.field === "email"

const tutorBody = (input: TutorInput) => ({
  ...input,
  name: input.name.trim(),
  email: input.email.trim().toLowerCase(),
  phone: input.phone.trim(),
  address: input.address.trim(),
})

export async function saveTutor(
  input: TutorInput,
  id?: string
): Promise<Tutor & { credentialDelivery?: CredentialDelivery }> {
  const body = tutorBody(input)
  const { data } = id
    ? await httpClient.put<Tutor>(
        `/pengelola/tutor/${encodeURIComponent(id)}`,
        body
      )
    : await httpClient.post<
        Tutor & { credentialDelivery?: CredentialDelivery }
      >("/pengelola/tutor", body)
  return data
}

export function activeSchedulesOf(error: unknown): number | null {
  if (!isApiError(error) || error.serverCode !== "active_schedule") return null
  const schedules = (error.details as { schedules?: unknown } | undefined)
    ?.schedules
  return typeof schedules === "number" ? schedules : 0
}

export async function setTutorStatus(
  id: string,
  status: AccountStatus
): Promise<Tutor> {
  const { data } = await httpClient.patch<Tutor>(
    `/pengelola/tutor/${encodeURIComponent(id)}/status`,
    { status }
  )
  return data
}

export async function getStudents(
  filter: MasterFilter = {}
): Promise<StudentRow[]> {
  const { data } = await httpClient.get<StudentRow[]>("/pengelola/siswa", {
    params: filterParams(filter),
  })
  return data
}

export const studentsQuery = (filter: MasterFilter) =>
  queryOptions({
    queryKey: queryKeys.dataMaster.students(filter),
    queryFn: () => getStudents(filter),
  })

export async function getStudent(id: string): Promise<Student> {
  const { data } = await httpClient.get<Student>(
    `/pengelola/siswa/${encodeURIComponent(id)}`
  )
  return data
}

export const studentQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.dataMaster.student(id),
    queryFn: () => getStudent(id),
  })

export async function updateStudentLocation(
  id: string,
  input: { address: string; lat?: number; lng?: number }
): Promise<Student> {
  const { data } = await httpClient.patch<Student>(
    `/pengelola/siswa/${encodeURIComponent(id)}/lokasi`,
    { address: input.address.trim(), lat: input.lat, lng: input.lng }
  )
  return data
}

export async function setStudentStatus(
  id: string,
  status: AccountStatus
): Promise<Student> {
  const { data } = await httpClient.patch<Student>(
    `/pengelola/siswa/${encodeURIComponent(id)}/status`,
    { status }
  )
  return data
}
