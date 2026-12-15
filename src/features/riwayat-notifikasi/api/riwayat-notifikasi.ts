import { queryOptions } from "@tanstack/react-query"

import { CHANNEL_LABEL } from "@/features/pengaturan-notifikasi/api"
import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  LogFilter,
  LogList,
  LogNotificationKind,
  NotificationLog,
  Period,
  Recipient,
} from "@/types/riwayat-notifikasi"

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

const MASKED_PASSWORD = "••••"
export const hidesMessage = (log: Pick<NotificationLog, "kind" | "message">) =>
  log.kind === "kredensial-akun" && !log.message.includes(MASKED_PASSWORD)

const ROLE_LABEL: Record<Recipient["role"], string> = {
  tutor: "tutor",
  wali: "wali",
  pengelola: "pengelola",
}

export const recipientLabel = (r: Recipient) =>
  `${r.name} (${ROLE_LABEL[r.role]})`
export const channelContact = (
  log: Pick<NotificationLog, "channel" | "recipients">
) =>
  log.recipients.length === 1 && log.channel !== "aplikasi"
    ? `${CHANNEL_LABEL[log.channel]} · ${log.recipients[0].contact}`
    : CHANNEL_LABEL[log.channel]

export const PERIODS: Period[] = [
  "hari-ini",
  "7-hari",
  "bulan-ini",
  "bulan-lalu",
]

const logParams = (filter: LogFilter) => ({
  ...(filter.status && { status: filter.status }),
  ...(filter.kind && { jenis: filter.kind }),
  periode: filter.period,
})

export async function getNotificationLogs(filter: LogFilter): Promise<LogList> {
  const { data } = await httpClient.get<LogList>(
    "/pengelola/riwayat-notifikasi",
    {
      params: logParams(filter),
    }
  )
  return data
}

export const notificationLogsQuery = (filter: LogFilter) =>
  queryOptions({
    queryKey: queryKeys.riwayatNotifikasi.list(filter),
    queryFn: () => getNotificationLogs(filter),
  })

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
    queryKey: queryKeys.riwayatNotifikasi.detail(id),
    queryFn: () => getNotificationLog(id),
  })

export async function resendNotification(id: string): Promise<NotificationLog> {
  const { data } = await httpClient.post<NotificationLog>(
    `/pengelola/riwayat-notifikasi/${encodeURIComponent(id)}/kirim-ulang`
  )
  return data
}

export function resendFailureReason(error: unknown): string | null {
  if (!isApiError(error) || error.serverCode !== "resend_failed") return null
  const reason = (error.details as { reason?: unknown } | undefined)?.reason
  return typeof reason === "string" && reason ? reason : "Kontak tidak valid"
}

export async function resendAllFailed(
  filter: LogFilter
): Promise<{ sent: string[]; stillFailed: number }> {
  const { data } = await httpClient.post<{
    sent: string[]
    stillFailed: number
  }>("/pengelola/riwayat-notifikasi/kirim-ulang", {
    ...(filter.kind && { jenis: filter.kind }),
    periode: filter.period,
  })
  return data
}
