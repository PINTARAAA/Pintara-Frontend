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

/*
 * P14 · Notifikasi (pengelola) · Figma "Notifikasi / Pengelola"
 *
 * Baru: pendaftaran baru, pengajuan perubahan jadwal, notifikasi gagal
 * terkirim, keberatan presensi. Sebelumnya: penawaran diterima, pembayaran
 * tagihan masuk. Kerangka daftar di NotificationScreen (sama dengan W9 · T7).
 *
 * Desktop: Figma "Notifikasi / Pengelola (Desktop)" lewat `desktopPage`.
 */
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

function NotifikasiPengelola() {
  const query = useQuery(pengelolaNotificationsQuery())
  return (
    <NotificationScreen
      query={query}
      queryKey={pengelolaNotificationsQuery().queryKey}
      icons={ICONS}
      markRead={markPengelolaRead}
      markAllRead={markAllPengelolaRead}
      emptyDescription="Pendaftaran baru, pengajuan jadwal, dan keberatan presensi akan muncul di sini."
      desktopPage
    />
  )
}

export { NotifikasiPengelola }
