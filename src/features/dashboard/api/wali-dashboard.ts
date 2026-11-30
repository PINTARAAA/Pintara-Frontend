import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { getWaliSchedule } from "@/features/jadwal/api"
import { httpClient } from "@/lib/api"
import type { WaliDashboardData } from "@/types/dashboard"

/*
 * Beranda Wali Murid · Figma PINTARA → UI Screen → Wali Murid → W1 · Beranda
 *
 * Sudah memakai BE:
 *   getWaliDashboard(studentId) → GET /wali/dashboard?siswa=
 *
 * Penyesuaian sementara (temuan #40):
 *   - BE belum mengirim `routineId` sesi; dilengkapi dari GET /wali/jadwal
 *     (sesi 7 hari ke depan). Sesi di luar itu tetap tanpa routineId dan
 *     tautannya diarahkan ke halaman Jadwal.
 *   - `weekSchedule` BE ikut memuat les berikutnya; dibuang agar tidak
 *     tampil dua kali.
 */

export async function getWaliDashboard(
  studentId?: string
): Promise<WaliDashboardData> {
  const { data } = await httpClient.get<WaliDashboardData>("/wali/dashboard", {
    params: studentId ? { siswa: studentId } : undefined,
  })

  const nextId = data.nextSession?.id
  const dashboard: WaliDashboardData = {
    ...data,
    tasks: presentTasks(data.tasks),
    weekSchedule: data.weekSchedule.filter((item) => item.id !== nextId),
  }

  const missing =
    (dashboard.nextSession && !dashboard.nextSession.routineId) ||
    dashboard.weekSchedule.some((item) => !item.routineId)
  if (!missing) return dashboard

  const schedule = await getWaliSchedule(data.activeStudentId)
  const routineOf = new Map(
    schedule.week.sessions.map((session) => [session.id, session.routineId])
  )
  return {
    ...dashboard,
    nextSession: dashboard.nextSession && {
      ...dashboard.nextSession,
      routineId: dashboard.nextSession.routineId ?? routineOf.get(dashboard.nextSession.id),
    },
    weekSchedule: dashboard.weekSchedule.map((item) => ({
      ...item,
      routineId: item.routineId ?? routineOf.get(item.id),
    })),
  }
}

export const waliDashboardQuery = (studentId?: string) =>
  queryOptions({
    queryKey: ["dashboard", "wali", studentId ?? "default"],
    queryFn: () => getWaliDashboard(studentId),
  })
