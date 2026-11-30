import { queryOptions } from "@tanstack/react-query"
import { differenceInCalendarDays } from "date-fns"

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

/* Jadwal mingguan BE mencakup 4 minggu (0 = 7 hari mulai hari ini) */
const SCHEDULE_WEEKS = 4

/*
 * 404 bila sesi tidak ada atau bukan milik tutor ini. Bila BE belum mengirim
 * routineId/kelas/alamat (temuan #23), lengkapi dari item jadwal mingguan.
 */
export async function getTutorScheduleSession(
  id: string
): Promise<TutorScheduleDetail> {
  const { data } = await httpClient.get<TutorScheduleDetail>(
    `/tutor/jadwal/${encodeURIComponent(id)}`
  )
  if (data.routineId) return data

  const week = Math.floor(
    differenceInCalendarDays(data.start, new Date()) / 7
  )
  if (week < 0 || week >= SCHEDULE_WEEKS) return data
  const schedule = await getTutorSchedule(week)
  const item = schedule.days
    .flatMap((day) => day.sessions)
    .find((session) => session.id === data.id)
  if (!item) return data
  return {
    ...data,
    routineId: item.routineId,
    address: data.address ?? item.address,
    student: { ...data.student, grade: data.student.grade ?? item.student.grade },
  }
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
