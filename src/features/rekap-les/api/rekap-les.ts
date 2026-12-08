import { queryOptions } from "@tanstack/react-query"
import { format } from "date-fns"

import { httpClient } from "@/lib/api"
import type { LessonRecap, RecapFilter } from "@/types/rekap-les"

export async function getLessonRecap(filter: RecapFilter = {}): Promise<LessonRecap> {
  const { data } = await httpClient.get<LessonRecap>("/pengelola/riwayat-les", {
    params: {
      ...(filter.month && { bulan: format(filter.month, "yyyy-MM") }),
      ...(filter.tutorId && { tutorId: filter.tutorId }),
      ...(filter.studentId && { siswaId: filter.studentId }),
    },
  })
  return data
}

export const lessonRecapQuery = (filter: RecapFilter) =>
  queryOptions({
    queryKey: [
      "rekap-les",
      filter.month ? format(filter.month, "yyyy-MM") : "now",
      filter.tutorId ?? "",
      filter.studentId ?? "",
    ],
    queryFn: () => getLessonRecap(filter),
  })
