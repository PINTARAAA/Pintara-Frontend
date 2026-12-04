import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError } from "@/lib/api"
import type { MatchingCandidates } from "@/types/pencocokan"
import type { PengelolaRegistration } from "@/types/verifikasi"

/*
 * Pencocokan Tutor · Figma PINTARA → UI Screen → Pengelola LBB →
 * P3 · Pencocokan Tutor
 *
 * Antrean, kandidat, dan pilih tutor memakai BE: /pengelola/pencocokan(/:id).
 * Usulan jadwal (temuan #45): POST /pengelola/pendaftaran/:id/usulan-jadwal.
 *
 * Kandidat dinilai BE dari 3 kriteria — mapel & jenjang, ketersediaan
 * hari/jam, dan jarak (maks. MAX_DISTANCE_KM) — ditambah rating tutor.
 */
export const MAX_DISTANCE_KM = 5

/* ---------- Format ---------- */

/* ["Senin", "Kamis"] → "Senin & Kamis" */
export const joinAnd = (items: string[]) =>
  items.length <= 2
    ? items.join(" & ")
    : `${items.slice(0, -1).join(", ")} & ${items.at(-1)}`

/* ---------- Antrean ---------- */

/* Terverifikasi & belum punya tutor; BE mengurutkan dari yang paling lama menunggu */
export async function getMatchingQueue(): Promise<PengelolaRegistration[]> {
  const { data } = await httpClient.get<PengelolaRegistration[]>(
    "/pengelola/pencocokan"
  )
  return data
}

export const matchingQueueQuery = () =>
  queryOptions({
    queryKey: ["pencocokan", "antrean"],
    queryFn: getMatchingQueue,
  })

/* ---------- Kandidat ---------- */

/* Kandidat dinilai BE (mapel & jenjang, hari/jam, jarak, rating) */
export async function getMatchingCandidates(
  id: string
): Promise<MatchingCandidates> {
  const { data } = await httpClient.get<MatchingCandidates>(
    `/pengelola/pencocokan/${encodeURIComponent(id)}`
  )
  return data
}

export const matchingCandidatesQuery = (id: string) =>
  queryOptions({
    queryKey: ["pencocokan", "kandidat", id],
    queryFn: () => getMatchingCandidates(id),
  })

/* ---------- Pilih tutor ---------- */

/* 409 already_processed bila siswa sudah punya tutor; 404 bila tutor tidak ada */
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

/* ---------- Usulan jadwal lain (temuan #45) ---------- */

export type ScheduleProposalInput = {
  days: string[]
  /* "HH.MM" */
  startTime: string
  note?: string
}

/*
 * Usulkan hari/jam lain saat tidak ada tutor yang cocok; wali mendapat
 * notifikasi dan menjawab di Status Pendaftaran. 409 proposal_pending bila
 * usulan sebelumnya belum dijawab, 409 already_processed bila sudah ada
 * tutor atau pendaftaran belum terverifikasi, 409 already_sent bila masih ada
 * penawaran tutor yang berjalan (BUG-24); 422 field `days`.
 */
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

/* Pesan untuk 409 dari usulan jadwal; null untuk error lain */
export function proposalConflictMessage(error: unknown): string | null {
  if (!isApiError(error)) return null
  if (error.serverCode === "proposal_pending") {
    return "Masih ada usulan jadwal yang menunggu jawaban wali."
  }
  if (error.serverCode === "already_sent") {
    return "Penawaran tutor untuk pendaftaran ini masih berjalan. Catat jawaban tutor di Penawaran terlebih dahulu."
  }
  if (error.serverCode === "already_processed") {
    /* Dua sebab (sudah ada tutor / belum terverifikasi); pesan BE membedakannya */
    return error.message.replace(/\.?$/, ".")
  }
  return null
}
