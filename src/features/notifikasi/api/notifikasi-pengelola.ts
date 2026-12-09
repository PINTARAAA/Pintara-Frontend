import { queryOptions, useQuery } from "@tanstack/react-query"

import { httpClient, queryKeys } from "@/lib/api"
import type {
  NotificationList,
  PengelolaNotificationKind,
} from "@/types/notifikasi"

export async function getPengelolaNotifications(): Promise<
  NotificationList<PengelolaNotificationKind>
> {
  const { data } = await httpClient.get<
    NotificationList<PengelolaNotificationKind>
  >("/pengelola/notifikasi")
  return data
}

export const pengelolaNotificationsQuery = () =>
  queryOptions({
    queryKey: queryKeys.notifikasi.pengelola,
    queryFn: getPengelolaNotifications,
    staleTime: 0,
  })

export function usePengelolaUnreadNotifications() {
  return useQuery({
    ...pengelolaNotificationsQuery(),
    select: (d) => d.unread.length,
  }).data
}

export async function markPengelolaRead(id: string) {
  await httpClient.post(`/pengelola/notifikasi/${id}/dibaca`)
}

export async function markAllPengelolaRead() {
  await httpClient.post("/pengelola/notifikasi/dibaca-semua")
}
