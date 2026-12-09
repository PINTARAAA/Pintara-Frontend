import { queryOptions, useQuery } from "@tanstack/react-query"

import { httpClient, queryKeys } from "@/lib/api"
import type {
  NotificationList,
  TutorNotificationKind,
} from "@/types/notifikasi"

export async function getTutorNotifications(): Promise<
  NotificationList<TutorNotificationKind>
> {
  const { data } =
    await httpClient.get<NotificationList<TutorNotificationKind>>(
      "/tutor/notifikasi"
    )
  return data
}

export const tutorNotificationsQuery = () =>
  queryOptions({
    queryKey: queryKeys.notifikasi.tutor,
    queryFn: getTutorNotifications,
    staleTime: 0,
  })

export function useTutorUnreadNotifications() {
  return useQuery({
    ...tutorNotificationsQuery(),
    select: (d) => d.unread.length,
  }).data
}

export async function markTutorRead(id: string) {
  await httpClient.post(`/tutor/notifikasi/${id}/dibaca`)
}

export async function markAllTutorRead() {
  await httpClient.post("/tutor/notifikasi/dibaca-semua")
}
