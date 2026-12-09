import * as React from "react"
import { useQuery, useQueryClient, type Query } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { openEventStream } from "@/lib/api"
import {
  getNotifications,
  getPengelolaNotifications,
  getTutorNotifications,
  markPengelolaRead,
  markRead,
  markTutorRead,
  notificationsQuery,
  pengelolaNotificationsQuery,
  tutorNotificationsQuery,
} from "@/features/notifikasi/api"
import type { Role } from "@/types/auth"
import type { AppNotification, NotificationList } from "@/types/notifikasi"

import { useNotificationTarget } from "@/features/notifikasi/hooks"

const POLL_MS = 30_000
const POLL_SSE_MS = 5 * 60_000

const SKIP_REFRESH = new Set(["notifikasi", "auth", "akun"])

type Watch = {
  queryKey: readonly unknown[]
  fetch: () => Promise<NotificationList<string>>
  markRead: (id: string) => Promise<void>
}

const WATCH: Record<Role, Watch> = {
  wali: {
    queryKey: notificationsQuery().queryKey,
    fetch: getNotifications,
    markRead,
  },
  tutor: {
    queryKey: tutorNotificationsQuery().queryKey,
    fetch: getTutorNotifications,
    markRead: markTutorRead,
  },
  pengelola: {
    queryKey: pengelolaNotificationsQuery().queryKey,
    fetch: getPengelolaNotifications,
    markRead: markPengelolaRead,
  },
}

const shouldRefresh = (query: Query) =>
  !SKIP_REFRESH.has(String(query.queryKey[0]))

function NotificationWatcher({ role }: { role: Role }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const watch = WATCH[role]
  const targetOf = useNotificationTarget(role)
  const targetRef = React.useRef(targetOf)
  React.useEffect(() => {
    targetRef.current = targetOf
  }, [targetOf])
  const [streaming, setStreaming] = React.useState(false)
  const { data } = useQuery({
    queryKey: watch.queryKey,
    queryFn: watch.fetch,
    staleTime: 0,
    refetchInterval: streaming ? POLL_SSE_MS : POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  })
  React.useEffect(
    () =>
      openEventStream({
        onStatusChange: (connected) => {
          if (!connected) setStreaming(false)
        },
        onEvent: ({ event, data: payload }) => {
          setStreaming(true)
          if (event === "notification") {
            void queryClient.invalidateQueries({ queryKey: watch.queryKey })
          } else if (
            event === "invalidate" &&
            typeof payload.scope === "string"
          ) {
            void queryClient.invalidateQueries({ queryKey: [payload.scope] })
          }
        },
      }),
    [queryClient, watch.queryKey]
  )

  const seen = React.useRef<Set<string> | null>(null)

  React.useEffect(() => {
    if (!data) return
    if (seen.current === null) {
      seen.current = new Set(data.unread.map((n) => n.id))
      return
    }
    const known = seen.current
    const fresh = data.unread.filter((n) => !known.has(n.id))
    if (fresh.length === 0) return
    fresh.forEach((n) => known.add(n.id))

    void queryClient.invalidateQueries({ predicate: shouldRefresh })

    const open = async (target: AppNotification<string> | null) => {
      if (target) {
        await watch.markRead(target.id).catch(() => undefined)
        void queryClient.invalidateQueries({ queryKey: watch.queryKey })
      }
      navigate(target ? targetRef.current(target) : `/${role}/notifikasi`)
    }
    const [first] = fresh
    toast.info(
      fresh.length === 1 ? first.title : `${fresh.length} notifikasi baru`,
      {
        description: fresh.length === 1 ? first.body : first.title,
        duration: 10_000,
        action: {
          label: "Lihat",
          onClick: () => void open(fresh.length === 1 ? first : null),
        },
      }
    )
  }, [data, navigate, queryClient, role, watch])

  return null
}

export { NotificationWatcher }
