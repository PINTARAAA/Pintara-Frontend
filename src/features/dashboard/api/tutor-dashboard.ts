import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { httpClient, queryKeys } from "@/lib/api"
import type { TutorDashboardData } from "@/types/dashboard"

export async function getTutorDashboard(): Promise<TutorDashboardData> {
  const { data } = await httpClient.get<TutorDashboardData>("/tutor/dashboard")
  return { ...data, tasks: presentTasks(data.tasks) }
}

export const tutorDashboardQuery = () =>
  queryOptions({
    queryKey: queryKeys.dashboard.tutor,
    queryFn: getTutorDashboard,
  })
