import { queryOptions } from "@tanstack/react-query"

import { httpClient, queryKeys } from "@/lib/api"
import type {
  SessionType,
  SessionTypeInput,
  Subject,
  SubjectInput,
} from "@/types/master-data"

const FIVE_MINUTES = 5 * 60 * 1000

/** Daftar aktif untuk form; endpoint publik, tanpa perlu login. */
export async function getSubjects(): Promise<Subject[]> {
  const { data } = await httpClient.get<Subject[]>("/publik/mata-pelajaran")
  return data
}

export const subjectsQuery = () =>
  queryOptions({
    queryKey: queryKeys.masterData.subjects,
    queryFn: getSubjects,
    staleTime: FIVE_MINUTES,
  })

/** Daftar pengelola, termasuk mata pelajaran nonaktif. */
export async function getAllSubjects(): Promise<Subject[]> {
  const { data } = await httpClient.get<Subject[]>("/pengelola/mata-pelajaran")
  return data
}

export const allSubjectsQuery = () =>
  queryOptions({
    queryKey: queryKeys.masterData.allSubjects,
    queryFn: getAllSubjects,
  })

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const { data } = await httpClient.post<Subject>(
    "/pengelola/mata-pelajaran",
    input
  )
  return data
}

export async function updateSubject(
  id: string,
  input: SubjectInput
): Promise<Subject> {
  const { data } = await httpClient.put<Subject>(
    `/pengelola/mata-pelajaran/${encodeURIComponent(id)}`,
    input
  )
  return data
}

export async function getSessionTypes(): Promise<SessionType[]> {
  const { data } = await httpClient.get<SessionType[]>("/publik/jenis-sesi")
  return data
}

export const sessionTypesQuery = () =>
  queryOptions({
    queryKey: queryKeys.masterData.sessionTypes,
    queryFn: getSessionTypes,
    staleTime: FIVE_MINUTES,
  })

/** Daftar pengelola, termasuk jenis sesi nonaktif. */
export async function getAllSessionTypes(): Promise<SessionType[]> {
  const { data } = await httpClient.get<SessionType[]>("/pengelola/jenis-sesi")
  return data
}

export const allSessionTypesQuery = () =>
  queryOptions({
    queryKey: queryKeys.masterData.allSessionTypes,
    queryFn: getAllSessionTypes,
  })

export async function createSessionType(
  input: SessionTypeInput
): Promise<SessionType> {
  const { data } = await httpClient.post<SessionType>(
    "/pengelola/jenis-sesi",
    input
  )
  return data
}

export async function updateSessionType(
  id: string,
  input: SessionTypeInput
): Promise<SessionType> {
  const { data } = await httpClient.put<SessionType>(
    `/pengelola/jenis-sesi/${encodeURIComponent(id)}`,
    input
  )
  return data
}

export async function deactivateSessionType(id: string): Promise<void> {
  await httpClient.delete(`/pengelola/jenis-sesi/${encodeURIComponent(id)}`)
}

/** Subjek yang boleh dipilih untuk satu jenjang. */
export const subjectsForLevel = (subjects: Subject[], level?: string) =>
  subjects.filter(
    (subject) =>
      subject.isActive && (!level || subject.levels.some((l) => l === level))
  )
