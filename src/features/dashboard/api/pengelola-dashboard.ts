import { queryOptions } from "@tanstack/react-query"

import { presentTasks } from "@/features/dashboard/api/tasks"
import { httpClient } from "@/lib/api"
import type { PengelolaDashboardData } from "@/types/dashboard"

/*
 * Beranda Pengelola LBB · Figma PINTARA → UI Screen → Pengelola → P1 · Beranda
 *
 * Sudah memakai BE:
 *   getPengelolaDashboard() → GET /pengelola/dashboard
 *
 * Label tombol tugas "Perlu tindakan" dilengkapi di FE (presentTasks).
 */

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
