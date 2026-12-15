import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import {
  CircleCheckIcon,
  ClipboardCheckIcon,
  ClockIcon,
  TriangleAlertIcon,
  UserPlusIcon,
  WalletIcon,
} from "lucide-react"

import {
  markAllTutorRead,
  markTutorRead,
  tutorNotificationsQuery,
} from "@/features/notifikasi/api"
import { NotificationScreen } from "@/features/notifikasi/components"
import type { TutorNotificationKind } from "@/types/notifikasi"

const ICONS: Record<TutorNotificationKind, React.ReactNode> = {
  presensi: <ClipboardCheckIcon />,
  keberatan: <TriangleAlertIcon />,
  pengingat: <ClockIcon />,
  rekap: <CircleCheckIcon />,
  honor: <WalletIcon />,
  penawaran: <UserPlusIcon />,
}

const KIND_LABELS: Record<TutorNotificationKind, string> = {
  presensi: "Presensi",
  keberatan: "Keberatan",
  pengingat: "Pengingat",
  rekap: "Rekap",
  honor: "Honor",
  penawaran: "Penawaran",
}

function NotifikasiTutor() {
  const query = useQuery(tutorNotificationsQuery())
  return (
    <NotificationScreen
      query={query}
      queryKey={tutorNotificationsQuery().queryKey}
      icons={ICONS}
      kindLabels={KIND_LABELS}
      markRead={markTutorRead}
      markAllRead={markAllTutorRead}
      emptyDescription="Kabar soal penawaran, jadwal, presensi, dan honor akan muncul di sini."
      desktopPage
    />
  )
}

export { NotifikasiTutor }
