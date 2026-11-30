import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { httpClient } from "@/lib/api"
import type { TutorDashboardData } from "@/types/dashboard"

/*
 * Beranda Tutor · Figma PINTARA → UI Screen → Tutor → T1 · Beranda
 *
 * Sudah memakai BE:
 *   getTutorDashboard() → GET /tutor/dashboard
 *
 * Penyesuaian sementara (temuan #40):
 *   - label & penekanan tugas "Perlu tindakan" diturunkan di FE;
 *   - `upcoming` BE ikut memuat les berikutnya; dibuang agar tidak tampil
 *     dua kali (kartu "Jadwal berikutnya" sudah menampilkannya).
 */

export async function getTutorDashboard(): Promise<TutorDashboardData> {
  const { data } = await httpClient.get<TutorDashboardData>("/tutor/dashboard")
  const nextId = data.nextSession?.id
  return {
    ...data,
    tasks: presentTasks(data.tasks),
    upcoming: data.upcoming.filter((item) => item.id !== nextId),
  }
}

export const tutorDashboardQuery = () =>
  queryOptions({
    queryKey: ["dashboard", "tutor"],
    queryFn: getTutorDashboard,
  })
