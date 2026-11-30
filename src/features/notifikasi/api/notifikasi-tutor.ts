import { queryOptions, useQuery } from "@tanstack/react-query"

import { httpClient } from "@/lib/api"
import { assertMockAllowed } from "@/lib/data/mock"
import type {
  NotificationList,
  TutorNotificationKind,
} from "@/types/notifikasi"

/*
 * Notifikasi Tutor · Figma PINTARA → UI Screen → Tutor → T7
 *
 * Sudah memakai BE:
 *   getTutorNotifications() → GET /tutor/notifikasi
 *   markTutorRead(id)       → POST /tutor/notifikasi/:id/dibaca
 *
 * TODO(backend):
 *   markAllTutorRead()      → httpClient.post("/tutor/notifikasi/dibaca-semua")
 *
 * Notifikasi dibuat BE saat terjadi aksi (wali menyetujui / mengajukan
 * keberatan presensi, penawaran & jadwal dari pengelola, rekap honor).
 * Notifikasi turunan mock ("Isi presensi yang terlewat" dari data presensi,
 * "Pengingat jadwal" 2 jam sebelum sesi) tidak dihitung lagi di FE dan belum
 * dibuat otomatis oleh BE (temuan #37).
 */

/* ---------- Query ---------- */

/* Belum dibaca & sudah dibaca, masing-masing terbaru dulu (maks. 100) */
export async function getTutorNotifications(): Promise<
  NotificationList<TutorNotificationKind>
> {
  const { data } = await httpClient.get<NotificationList<TutorNotificationKind>>(
    "/tutor/notifikasi"
  )
  return data
}

export const tutorNotificationsQuery = () =>
  queryOptions({
    queryKey: ["notifikasi", "tutor"],
    queryFn: getTutorNotifications,
    /* Selalu ambil ulang saat layar dibuka: notifikasi bisa bertambah dari fitur lain */
    staleTime: 0,
  })

/* Jumlah belum dibaca untuk titik merah lonceng di layar tab tutor */
export function useTutorUnreadNotifications() {
  return useQuery({
    ...tutorNotificationsQuery(),
    select: (d) => d.unread.length,
  }).data
}

/* ---------- Aksi ---------- */

/* BE membalas { ok: true }, termasuk untuk ID yang tidak dikenal (temuan #38) */
export async function markTutorRead(id: string) {
  await httpClient.post(`/tutor/notifikasi/${id}/dibaca`)
}

export async function markAllTutorRead() {
  assertMockAllowed()
}
