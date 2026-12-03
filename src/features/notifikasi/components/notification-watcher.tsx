import * as React from "react"
import { useQuery, useQueryClient, type Query } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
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

/*
 * Pemantau notifikasi · dipasang sekali di RoleShell (semua layar peran).
 *
 * Tahap 1 pembaruan otomatis (temuan #51): daftar notifikasi peran diambil
 * ulang tiap POLL_MS selama tab terlihat, dan saat tab kembali difokus.
 * Bila ada notifikasi belum dibaca yang baru:
 *   - toast berisi judul notifikasi + tombol "Lihat" (tandai dibaca, buka
 *     tujuannya; lebih dari satu → buka layar Notifikasi),
 *   - semua query yang sedang tampil dimuat ulang, sehingga daftar
 *     pendaftaran, penawaran, jadwal, presensi, tagihan, dsb. ikut segar
 *     tanpa refresh halaman.
 * Pengambilan pertama hanya menjadi patokan (tidak memunculkan toast).
 * Bila BE kelak menyediakan stream SSE (#51), polling cukup diperlambat.
 */
const POLL_MS = 30_000

/* Query yang tidak perlu ikut dimuat ulang saat ada notifikasi baru */
const SKIP_REFRESH = new Set(["notifikasi", "auth", "akun"])

type Watch = {
  queryKey: readonly unknown[]
  fetch: () => Promise<NotificationList<string>>
  markRead: (id: string) => Promise<void>
}

/* queryKey sama dengan query layar Notifikasi & titik merah lonceng */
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
  const { data } = useQuery({
    queryKey: watch.queryKey,
    queryFn: watch.fetch,
    staleTime: 0,
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  })
  /* ID belum dibaca yang sudah pernah terlihat; null = belum ada patokan */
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
      navigate(target?.to ?? `/${role}/notifikasi`)
    }
    const [first] = fresh
    toast.info(
      fresh.length === 1 ? first.title : `${fresh.length} notifikasi baru`,
      {
        description: fresh.length === 1 ? first.body : first.title,
        /* Lebih lama dari bawaan (4 dtk): muncul tanpa diminta pengguna */
        duration: 10_000,
        action: {
          label: "Lihat",
          onClick: () => void open(fresh.length === 1 ? first : null),
        },
      },
    )
  }, [data, navigate, queryClient, role, watch])

  return null
}

export { NotificationWatcher }
