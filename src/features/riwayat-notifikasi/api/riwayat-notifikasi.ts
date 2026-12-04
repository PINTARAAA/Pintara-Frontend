import { queryOptions } from "@tanstack/react-query"

import { CHANNEL_LABEL } from "@/features/pengaturan-notifikasi/api"
import { httpClient, isApiError } from "@/lib/api"
import type {
  LogFilter,
  LogList,
  LogNotificationKind,
  NotificationLog,
  Period,
  Recipient,
} from "@/types/riwayat-notifikasi"

/*
 * Riwayat Notifikasi · Figma PINTARA → UI Screen → Pengelola LBB →
 * P13 · Riwayat Notifikasi
 *
 * Sudah memakai BE:
 *   getNotificationLogs(filter)                     → GET /pengelola/riwayat-notifikasi?status=&jenis=&periode=
 *   resendAllFailed(filter)                         → POST /pengelola/riwayat-notifikasi/kirim-ulang
 *   getNotificationLog(id)                          → GET /pengelola/riwayat-notifikasi/:id
 *   resendNotification(id)                          → POST /pengelola/riwayat-notifikasi/:id/kirim-ulang
 *
 * Log dibuat setiap notifikasi dari P12 dikirim. Notifikasi gagal bisa
 * dikirim ulang; yang penyebabnya kontak tidak valid tetap gagal sampai
 * kontak penerima diperbarui (Manajemen Akun).
 */

export const KIND_LABEL: Record<LogNotificationKind, string> = {
  "pengingat-jadwal": "Pengingat jadwal les",
  "pengingat-presensi": "Pengingat presensi",
  "pendaftaran-baru": "Pendaftaran baru",
  "hasil-verifikasi": "Hasil verifikasi pendaftaran",
  "penawaran-tutor": "Penawaran tutor",
  "keberatan-presensi": "Keberatan presensi",
  "rekap-honor": "Rekap honor siap",
  "kredensial-akun": "Kredensial akun",
}

/*
 * Pesan kredensial sejak BE fd374df disimpan tersamarkan
 * ("Password sementara: ••••••••", BUG-03), jadi aman ditampilkan. Log yang
 * dibuat sebelumnya masih memuat password apa adanya dan tetap disembunyikan.
 */
const MASKED_PASSWORD = "••••"
export const hidesMessage = (log: Pick<NotificationLog, "kind" | "message">) =>
  log.kind === "kredensial-akun" && !log.message.includes(MASKED_PASSWORD)

const ROLE_LABEL: Record<Recipient["role"], string> = {
  tutor: "tutor",
  wali: "wali",
  pengelola: "pengelola",
}

export const recipientLabel = (r: Recipient) => `${r.name} (${ROLE_LABEL[r.role]})`
export const channelContact = (log: Pick<NotificationLog, "channel" | "recipients">) =>
  log.recipients.length === 1 && log.channel !== "aplikasi"
    ? `${CHANNEL_LABEL[log.channel]} · ${log.recipients[0].contact}`
    : CHANNEL_LABEL[log.channel]

/* ---------- Filter ---------- */

export const PERIODS: Period[] = ["hari-ini", "7-hari", "bulan-ini", "bulan-lalu"]

/* Filter FE → query BE (periode selalu dikirim: default BE "bulan-ini", FE "hari-ini") */
const logParams = (filter: LogFilter) => ({
  ...(filter.status && { status: filter.status }),
  ...(filter.kind && { jenis: filter.kind }),
  periode: filter.period,
})

/*
 * Gagal & terkirim sesuai filter; periode dihitung dari waktu kirim ulang
 * (bila ada) atau waktu kirim, terbaru dulu.
 */
export async function getNotificationLogs(filter: LogFilter): Promise<LogList> {
  const { data } = await httpClient.get<LogList>("/pengelola/riwayat-notifikasi", {
    params: logParams(filter),
  })
  return data
}

export const notificationLogsQuery = (filter: LogFilter) =>
  queryOptions({
    queryKey: ["riwayat-notifikasi", "daftar", filter],
    queryFn: () => getNotificationLogs(filter),
  })

/* ---------- Detail & kirim ulang ---------- */

/* 404 dari BE (ID log tidak dikenal) */
export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getNotificationLog(id: string): Promise<NotificationLog> {
  const { data } = await httpClient.get<NotificationLog>(
    `/pengelola/riwayat-notifikasi/${encodeURIComponent(id)}`
  )
  return data
}

export const notificationLogQuery = (id: string) =>
  queryOptions({
    queryKey: ["riwayat-notifikasi", "detail", id],
    queryFn: () => getNotificationLog(id),
  })

/*
 * Log terkirim → status Terkirim. Kontak tidak valid (permanent) → 409
 * resend_failed + details.reason; percobaan tetap dihitung BE.
 */
export async function resendNotification(id: string): Promise<NotificationLog> {
  const { data } = await httpClient.post<NotificationLog>(
    `/pengelola/riwayat-notifikasi/${encodeURIComponent(id)}/kirim-ulang`
  )
  return data
}

/* Alasan gagal dari 409 resend_failed (mis. "Nomor WhatsApp tidak aktif") */
export function resendFailureReason(error: unknown): string | null {
  if (!isApiError(error) || error.serverCode !== "resend_failed") return null
  const reason = (error.details as { reason?: unknown } | undefined)?.reason
  return typeof reason === "string" && reason ? reason : "Kontak tidak valid"
}

/*
 * Kirim ulang semua yang gagal sesuai jenis & periode (dihitung dari waktu
 * kirim pertama). sent = nama penerima per log yang berhasil; stillFailed =
 * jumlah log yang tetap gagal karena kontaknya tidak valid (permanent).
 */
export async function resendAllFailed(
  filter: LogFilter
): Promise<{ sent: string[]; stillFailed: number }> {
  const { data } = await httpClient.post<{ sent: string[]; stillFailed: number }>(
    "/pengelola/riwayat-notifikasi/kirim-ulang",
    { ...(filter.kind && { jenis: filter.kind }), periode: filter.period }
  )
  return data
}
