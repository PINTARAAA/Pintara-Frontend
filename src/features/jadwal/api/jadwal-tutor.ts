import { queryOptions } from "@tanstack/react-query"

import type { ScheduleChangeInput } from "@/features/jadwal/schemas"
import { httpClient } from "@/lib/api"
import type {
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
 * routineId = ID pasangan tutor–siswa (routineId pada item jadwal tutor).
 * Pengajuan masuk ke Pengelola (ditinjau_pengelola), sama seperti dari wali.
 */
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
