export type NotificationKind =
  "validasi" | "tagihan" | "jadwal" | "pembayaran" | "les"

export type AppNotification<Kind extends string = NotificationKind> = {
  id: string
  kind: Kind
  title: string
  body: string
  createdAt: Date
  read: boolean
  to: string
  status?: string
}

export type NotificationList<Kind extends string = NotificationKind> = {
  unread: AppNotification<Kind>[]
  read: AppNotification<Kind>[]
}

export type TutorNotificationKind =
  "presensi" | "keberatan" | "pengingat" | "rekap" | "honor" | "penawaran"

export type TutorNotification = AppNotification<TutorNotificationKind>

export type PengelolaNotificationKind =
  | "pendaftaran"
  | "perubahan-jadwal"
  | "notifikasi-gagal"
  | "keberatan"
  | "penawaran"
  | "pembayaran"
  /* Temuan #53: tagihan terbit/jatuh tempo, presensi (koreksi, keberatan
   * lanjutan, ringkasan), ulasan wali, dan perubahan data akun tutor */
  | "tagihan"
  | "presensi"
  | "ulasan"
  | "akun"
  /* Temuan #50: tutor melaporkan selisih honor */
  | "honor"

export type PengelolaNotification = AppNotification<PengelolaNotificationKind>
