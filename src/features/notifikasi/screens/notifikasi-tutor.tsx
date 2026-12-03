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

/*
 * T7 · Notifikasi (tutor) · Figma "Notifikasi / Tutor"
 *
 * Baru: presensi terlewat (→ isi presensi), keberatan dari wali (→ detail
 * presensi), pengingat jadwal (→ detail jadwal). Sebelumnya: rekap
 * presensi terverifikasi, honor dibayar, penawaran mengajar baru (→ detail
 * penawaran, temuan #41). Kerangka daftar di
 * NotificationScreen (sama dengan W9).
 * Desktop: Figma "Notifikasi / Tutor (Desktop)" lewat `desktopPage`.
 */
const ICONS: Record<TutorNotificationKind, React.ReactNode> = {
  presensi: <ClipboardCheckIcon />,
  keberatan: <TriangleAlertIcon />,
  pengingat: <ClockIcon />,
  rekap: <CircleCheckIcon />,
  honor: <WalletIcon />,
  penawaran: <UserPlusIcon />,
}

function NotifikasiTutor() {
  const query = useQuery(tutorNotificationsQuery())
  return (
    <NotificationScreen
      query={query}
      queryKey={tutorNotificationsQuery().queryKey}
      icons={ICONS}
      markRead={markTutorRead}
      markAllRead={markAllTutorRead}
      emptyDescription="Kabar soal penawaran, jadwal, presensi, dan honor akan muncul di sini."
      desktopPage
    />
  )
}

export { NotifikasiTutor }
