import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import {
  BellIcon,
  CircleCheckIcon,
  ClipboardCheckIcon,
  HandCoinsIcon,
  ReceiptIcon,
  RotateCwIcon,
  StarIcon,
  TriangleAlertIcon,
  UserCogIcon,
  UserPlusIcon,
  WalletIcon,
} from "lucide-react"

import {
  markAllPengelolaRead,
  markPengelolaRead,
  pengelolaNotificationsQuery,
} from "@/features/notifikasi/api"
import { NotificationScreen } from "@/features/notifikasi/components"
import type { PengelolaNotificationKind } from "@/types/notifikasi"

const ICONS: Record<PengelolaNotificationKind, React.ReactNode> = {
  pendaftaran: <UserPlusIcon />,
  "perubahan-jadwal": <RotateCwIcon />,
  "notifikasi-gagal": <BellIcon />,
  keberatan: <TriangleAlertIcon />,
  penawaran: <CircleCheckIcon />,
  pembayaran: <WalletIcon />,
  tagihan: <ReceiptIcon />,
  presensi: <ClipboardCheckIcon />,
  ulasan: <StarIcon />,
  akun: <UserCogIcon />,
  honor: <HandCoinsIcon />,
}

const KIND_LABELS: Record<PengelolaNotificationKind, string> = {
  pendaftaran: "Pendaftaran",
  "perubahan-jadwal": "Perubahan jadwal",
  "notifikasi-gagal": "Notifikasi gagal",
  keberatan: "Keberatan",
  penawaran: "Penawaran",
  pembayaran: "Pembayaran",
  tagihan: "Tagihan",
  presensi: "Presensi",
  ulasan: "Ulasan",
  akun: "Akun",
  honor: "Honor",
}

function NotifikasiPengelola() {
  const query = useQuery(pengelolaNotificationsQuery())
  return (
    <NotificationScreen
      query={query}
      queryKey={pengelolaNotificationsQuery().queryKey}
      icons={ICONS}
      kindLabels={KIND_LABELS}
      markRead={markPengelolaRead}
      markAllRead={markAllPengelolaRead}
      emptyDescription="Pendaftaran baru, pengajuan jadwal, dan keberatan presensi akan muncul di sini."
      desktopPage
    />
  )
}

export { NotifikasiPengelola }
