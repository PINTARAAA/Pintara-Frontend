import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import {
  CalendarIcon,
  CircleCheckIcon,
  ClipboardCheckIcon,
  RotateCwIcon,
  WalletIcon,
} from "lucide-react"

import {
  markAllRead,
  markRead,
  notificationsQuery,
} from "@/features/notifikasi/api"
import {
  NotificationScreen,
  useNotificationTarget,
} from "@/features/notifikasi/components"
import type { NotificationKind } from "@/types/notifikasi"

/*
 * W9 · Notifikasi (wali) · Figma "Notifikasi / Wali" dan "- Kosong"
 * Kerangka daftar ada di NotificationScreen.
 * Desktop: Figma "Notifikasi / Wali (Desktop)" dan "- Kosong (Desktop)"
 * lewat `desktopPage`.
 */
const ICONS: Record<NotificationKind, React.ReactNode> = {
  validasi: <ClipboardCheckIcon />,
  tagihan: <WalletIcon />,
  jadwal: <RotateCwIcon />,
  pembayaran: <CircleCheckIcon />,
  les: <CalendarIcon />,
}

function NotifikasiWali() {
  const query = useQuery(notificationsQuery())
  const targetOf = useNotificationTarget("wali")
  return (
    <NotificationScreen
      query={query}
      queryKey={notificationsQuery().queryKey}
      icons={ICONS}
      markRead={markRead}
      markAllRead={markAllRead}
      emptyDescription="Kabar soal jadwal, absensi, dan tagihan akan muncul di sini."
      desktopPage
      targetOf={targetOf}
    />
  )
}

export { NotifikasiWali }
