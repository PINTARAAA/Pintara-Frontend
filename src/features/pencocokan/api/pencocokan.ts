import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type { MatchingCandidates } from "@/types/pencocokan"
import type { PengelolaRegistration } from "@/types/verifikasi"

export const MAX_DISTANCE_KM = 5

export const joinAnd = (items: string[]) =>
  items.length <= 2
    ? items.join(" & ")
    : `${items.slice(0, -1).join(", ")} & ${items.at(-1)}`

export async function getMatchingQueue(): Promise<PengelolaRegistration[]> {
  const { data } = await httpClient.get<PengelolaRegistration[]>(
    "/pengelola/pencocokan"
  )
  return data
}

export const matchingQueueQuery = () =>
  queryOptions({
    queryKey: queryKeys.pencocokan.queue,
    queryFn: getMatchingQueue,
  })

export async function getMatchingCandidates(
  id: string
): Promise<MatchingCandidates> {
  const { data } = await httpClient.get<MatchingCandidates>(
    `/pengelola/pencocokan/${encodeURIComponent(id)}`
  )
  return {
    ...data,
    candidates: data.candidates.map((c) => ({
      ...c,
      education: c.education.replaceAll(" · ", ", "),
      criteria: c.criteria.map((k) => ({
        ...k,
        label: k.label.replaceAll(" · ", ", "),
      })),
    })),
  }
}

export const matchingCandidatesQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.pencocokan.candidates(id),
    queryFn: () => getMatchingCandidates(id),
  })

export async function selectTutor(
  registrationId: string,
  tutorId: string
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.post<PengelolaRegistration>(
    `/pengelola/pencocokan/${encodeURIComponent(registrationId)}`,
    { tutorId }
  )
  return data
}

export type ScheduleProposalInput = {
  days: string[]
  startTime: string
  note?: string
}

export async function proposeSchedule(
  registrationId: string,
  input: ScheduleProposalInput
): Promise<PengelolaRegistration> {
  const note = input.note?.trim()
  const { data } = await httpClient.post<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(registrationId)}/usulan-jadwal`,
    { days: input.days, startTime: input.startTime, ...(note && { note }) }
  )
  return data
}

export function proposalConflictMessage(error: unknown): string | null {
  if (!isApiError(error)) return null
  if (error.serverCode === "proposal_pending") {
    return "Masih ada usulan jadwal yang menunggu jawaban wali."
  }
  if (error.serverCode === "already_sent") {
    return "Penawaran tutor untuk pendaftaran ini masih berjalan. Catat jawaban tutor di Penawaran terlebih dahulu."
  }
  if (error.serverCode === "already_processed") {
    return error.message.replace(/\.?$/, ".")
  }
  return null
}
