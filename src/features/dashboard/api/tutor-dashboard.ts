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
 * Label & penekanan tugas "Perlu tindakan" diturunkan di FE (temuan #40).
 */

export async function getTutorDashboard(): Promise<TutorDashboardData> {
  const { data } = await httpClient.get<TutorDashboardData>("/tutor/dashboard")
  return { ...data, tasks: presentTasks(data.tasks) }
}

export const tutorDashboardQuery = () =>
  queryOptions({
    queryKey: ["dashboard", "tutor"],
    queryFn: getTutorDashboard,
  })
