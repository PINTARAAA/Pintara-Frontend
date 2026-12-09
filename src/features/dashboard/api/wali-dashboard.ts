import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { httpClient, queryKeys } from "@/lib/api"
import type { WaliDashboardData } from "@/types/dashboard"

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
    queryKey: queryKeys.dashboard.wali(studentId),
    queryFn: () => getWaliDashboard(studentId),
  })
