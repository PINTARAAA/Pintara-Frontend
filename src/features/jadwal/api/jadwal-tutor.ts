import { queryOptions } from "@tanstack/react-query"

import type { ScheduleChangeInput } from "@/features/jadwal/schemas"
import { httpClient, isApiError } from "@/lib/api"
import type {
  ChangeConfirmationInput,
  ChangeRequest,
  TutorSchedule,
  TutorScheduleDetail,
} from "@/types/jadwal"

/*
 * Jadwal tutor · Figma PINTARA → UI Screen → Tutor → T5 · Jadwal
 *
 * Sudah memakai BE: getTutorSchedule, getTutorScheduleSession,
 * submitTutorScheduleChange.
 */

/* ---------- Daftar per minggu ---------- */

/* 4 minggu ke depan (0 = minggu ini); hari kosong dikirim di freeDays */
export async function getTutorSchedule(week = 0): Promise<TutorSchedule> {
  const { data } = await httpClient.get<TutorSchedule>("/tutor/jadwal", {
    params: { minggu: week },
  })
  return data
}

export const tutorScheduleQuery = (week = 0) =>
  queryOptions({
    queryKey: ["jadwal", "tutor", week],
    queryFn: () => getTutorSchedule(week),
  })

/* ---------- Detail sesi ---------- */

/*
 * 404 bila sesi tidak ada atau bukan milik tutor ini. BE sudah mengirim
 * routineId, kelas, dan alamat seperti item jadwal mingguan.
 */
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
    queryKey: ["jadwal", "tutor", "sesi", id],
    queryFn: () => getTutorScheduleSession(id),
  })

/* ---------- Ajukan perubahan (tutor) ---------- */

/*
 * routineId = ID jadwal rutin (PairSession) sesi yang dipindah, dari item
 * atau detail jadwal tutor. BE menghitung tanggal berlaku dari sesi asal
 * berikutnya. Pengajuan masuk ke Pengelola (ditinjau_pengelola), sama seperti
 * dari wali; 409 already_processed bila sesi itu masih punya pengajuan terbuka.
 */
/* 409 already_processed saat mengajukan → sudah ada pengajuan terbuka */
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

/* ---------- Detail & konfirmasi pengajuan (tutor) ---------- */

/*
 * Detail pengajuan milik tutor (yang ia ajukan, atau yang diajukan wali
 * untuk sesinya). 404 bila bukan milik tutor ini. BE belum punya daftar
 * pengajuan tutor (TL-26), jadi id didapat dari respons POST atau dari
 * `details.requestId` pada 409 already_processed.
 */
export async function getTutorChangeRequest(id: string): Promise<ChangeRequest> {
  const { data } = await httpClient.get<ChangeRequest>(
    `/tutor/pengajuan-jadwal/${encodeURIComponent(id)}`
  )
  return data
}

export const tutorChangeRequestQuery = (id: string) =>
  queryOptions({
    queryKey: ["jadwal", "tutor", "pengajuan", id],
    queryFn: () => getTutorChangeRequest(id),
  })

/* Konfirmasi tutor atas pengajuan wali (status konfirmasi_tutor) */
export async function confirmTutorChangeRequest(
  id: string,
  input: ChangeConfirmationInput
): Promise<ChangeRequest> {
  const { data } = await httpClient.post<ChangeRequest>(
    `/tutor/pengajuan-jadwal/${encodeURIComponent(id)}/konfirmasi`,
    { approved: input.approved, ...(input.note?.trim() && { note: input.note.trim() }) }
  )
  return data
}
