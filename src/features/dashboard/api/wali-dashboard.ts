import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { httpClient } from "@/lib/api"
import type { WaliDashboardData } from "@/types/dashboard"

/*
 * Beranda Wali Murid · Figma PINTARA → UI Screen → Wali Murid → W1 · Beranda
 *
 * Sudah memakai BE:
 *   getWaliDashboard(studentId) → GET /wali/dashboard?siswa=
 *
 * BE mengirim `routineId` di nextSession & weekSchedule (untuk "Ajukan
 * perubahan"), dan weekSchedule tidak memuat les berikutnya.
 */

export async function getWaliDashboard(
  studentId?: string
): Promise<WaliDashboardData> {
  const { data } = await httpClient.get<WaliDashboardData>("/wali/dashboard", {
    params: studentId ? { siswa: studentId } : undefined,
  })
  return { ...data, tasks: presentTasks(data.tasks) }
}

export const waliDashboardQuery = (studentId?: string) =>
  queryOptions({
    queryKey: ["dashboard", "wali", studentId ?? "default"],
    queryFn: () => getWaliDashboard(studentId),
  })
