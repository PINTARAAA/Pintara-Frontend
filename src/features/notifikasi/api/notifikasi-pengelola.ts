import { queryOptions, useQuery } from "@tanstack/react-query"

import { httpClient } from "@/lib/api"
import { assertMockAllowed } from "@/lib/data/mock"
import type {
  NotificationList,
  PengelolaNotificationKind,
} from "@/types/notifikasi"

/*
 * Notifikasi Pengelola · Figma PINTARA → UI Screen → Pengelola LBB →
 * P14 · Notifikasi
 *
 * Sudah memakai BE:
 *   getPengelolaNotifications() → GET /pengelola/notifikasi
 *   markPengelolaRead(id)       → POST /pengelola/notifikasi/:id/dibaca
 *
 * TODO(backend):
 *   markAllPengelolaRead()      → httpClient.post("/pengelola/notifikasi/dibaca-semua")
 *
 * BE mengirim notifikasi ke semua pengelola aktif saat ada pendaftaran baru,
 * pengajuan perubahan jadwal, dan keberatan presensi. Tautan `to` dari BE
 * membuka layar terkait (P2, P5, P6).
 */

/* ---------- Query ---------- */

/* Belum dibaca & sudah dibaca, masing-masing terbaru dulu (maks. 100) */
export async function getPengelolaNotifications(): Promise<
  NotificationList<PengelolaNotificationKind>
> {
  const { data } = await httpClient.get<
    NotificationList<PengelolaNotificationKind>
  >("/pengelola/notifikasi")
  return data
}

export const pengelolaNotificationsQuery = () =>
  queryOptions({
    queryKey: ["notifikasi", "pengelola"],
    queryFn: getPengelolaNotifications,
    staleTime: 0,
  })

/* Jumlah belum dibaca untuk titik merah lonceng di layar tab pengelola */
export function usePengelolaUnreadNotifications() {
  return useQuery({
    ...pengelolaNotificationsQuery(),
    select: (d) => d.unread.length,
  }).data
}

/* ---------- Aksi ---------- */

/* BE membalas { ok: true }, termasuk untuk ID yang tidak dikenal (temuan #38) */
export async function markPengelolaRead(id: string) {
  await httpClient.post(`/pengelola/notifikasi/${id}/dibaca`)
}

export async function markAllPengelolaRead() {
  assertMockAllowed()
}
