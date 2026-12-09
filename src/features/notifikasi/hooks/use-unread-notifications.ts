import { useQuery } from "@tanstack/react-query"

import {
  notificationsQuery,
  pengelolaNotificationsQuery,
  tutorNotificationsQuery,
} from "@/features/notifikasi/api"

function useUnreadNotifications() {
  return useQuery({ ...notificationsQuery(), select: (d) => d.unread.length })
    .data
}

function useTutorUnreadNotifications() {
  return useQuery({
    ...tutorNotificationsQuery(),
    select: (d) => d.unread.length,
  }).data
}

function usePengelolaUnreadNotifications() {
  return useQuery({
    ...pengelolaNotificationsQuery(),
    select: (d) => d.unread.length,
  }).data
}

export {
  usePengelolaUnreadNotifications,
  useTutorUnreadNotifications,
  useUnreadNotifications,
}
