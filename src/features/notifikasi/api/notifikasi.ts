import { queryOptions, useQuery } from "@tanstack/react-query"

import { httpClient, queryKeys } from "@/lib/api"
import type { NotificationList } from "@/types/notifikasi"

export async function getNotifications(): Promise<NotificationList> {
  const { data } = await httpClient.get<NotificationList>("/wali/notifikasi")
  return data
}

export const notificationsQuery = () =>
  queryOptions({
    queryKey: queryKeys.notifikasi.wali,
    queryFn: getNotifications,
    staleTime: 0,
  })

export function useUnreadNotifications() {
  return useQuery({ ...notificationsQuery(), select: (d) => d.unread.length })
    .data
}

export async function markRead(id: string) {
  await httpClient.post(`/wali/notifikasi/${id}/dibaca`)
}

export async function markAllRead() {
  await httpClient.post("/wali/notifikasi/dibaca-semua")
}
