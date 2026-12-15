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
import { NotificationScreen } from "@/features/notifikasi/components"
import { useNotificationTarget } from "@/features/notifikasi/hooks"
import type { NotificationKind } from "@/types/notifikasi"

const ICONS: Record<NotificationKind, React.ReactNode> = {
  validasi: <ClipboardCheckIcon />,
  tagihan: <WalletIcon />,
  jadwal: <RotateCwIcon />,
  pembayaran: <CircleCheckIcon />,
  les: <CalendarIcon />,
}

const KIND_LABELS: Record<NotificationKind, string> = {
  validasi: "Validasi",
  tagihan: "Tagihan",
  jadwal: "Jadwal",
  pembayaran: "Pembayaran",
  les: "Les",
}

function NotifikasiWali() {
  const query = useQuery(notificationsQuery())
  const targetOf = useNotificationTarget("wali")
  return (
    <NotificationScreen
      query={query}
      queryKey={notificationsQuery().queryKey}
      icons={ICONS}
      kindLabels={KIND_LABELS}
      markRead={markRead}
      markAllRead={markAllRead}
      emptyDescription="Kabar soal jadwal, absensi, dan tagihan akan muncul di sini."
      desktopPage
      targetOf={targetOf}
    />
  )
}

export { NotifikasiWali }
