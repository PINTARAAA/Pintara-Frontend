import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { httpClient } from "@/lib/api"
import type { PengelolaDashboardData } from "@/types/dashboard"

export async function getPengelolaDashboard(): Promise<PengelolaDashboardData> {
  const { data } = await httpClient.get<PengelolaDashboardData>(
    "/pengelola/dashboard"
  )
  return { ...data, tasks: presentTasks(data.tasks) }
}

export const pengelolaDashboardQuery = () =>
  queryOptions({
    queryKey: ["dashboard", "pengelola"],
    queryFn: getPengelolaDashboard,
  })
