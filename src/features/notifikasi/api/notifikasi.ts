import { queryOptions, useQuery } from "@tanstack/react-query"

import { httpClient } from "@/lib/api"
import { assertMockAllowed } from "@/lib/data/mock"
import { notificationsStore } from "@/lib/data/notifikasi"
import type { NotificationList } from "@/types/notifikasi"

/*
 * Notifikasi Wali Murid · Figma PINTARA → UI Screen → Wali Murid → W9
 *
 * Sudah memakai BE:
 *   getNotifications()  → GET /wali/notifikasi
 *   markRead(id)        → POST /wali/notifikasi/:id/dibaca
 *
 * TODO(backend):
 *   markAllRead()       → httpClient.post("/wali/notifikasi/dibaca-semua")
 *
 * Notifikasi dibuat BE saat terjadi aksi di fitur lain (presensi diisi tutor,
 * pengajuan jadwal diputuskan, pembayaran, hasil verifikasi). Tidak ada lagi
 * notifikasi turunan yang dihitung di FE.
 */

/* ---------- Query ---------- */

/* Belum dibaca & sudah dibaca, masing-masing terbaru dulu (maks. 100) */
export async function getNotifications(): Promise<NotificationList> {
  const { data } = await httpClient.get<NotificationList>("/wali/notifikasi")
  return data
}

export const notificationsQuery = () =>
  queryOptions({
    queryKey: ["notifikasi"],
    queryFn: getNotifications,
    /* Selalu ambil ulang saat layar dibuka: notifikasi bisa bertambah dari fitur lain */
    staleTime: 0,
  })

/* Jumlah belum dibaca untuk titik merah lonceng di layar tab wali */
export function useUnreadNotifications() {
  return useQuery({ ...notificationsQuery(), select: (d) => d.unread.length }).data
}

/* ---------- Aksi ---------- */

/* BE membalas { ok: true }, termasuk untuk ID yang tidak dikenal (temuan #38) */
export async function markRead(id: string) {
  await httpClient.post(`/wali/notifikasi/${id}/dibaca`)
}

export async function markAllRead() {
  assertMockAllowed()
  notificationsStore.forEach((n) => (n.read = true))
}
