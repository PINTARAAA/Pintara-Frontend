import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError } from "@/lib/api"
import type {
  Channel,
  NotificationSetting,
  SettingInput,
} from "@/types/pengaturan-notifikasi"

/*
 * Pengaturan Notifikasi · Figma PINTARA → UI Screen → Pengelola LBB →
 * P12 · Pengaturan Notifikasi
 *
 * Sudah memakai BE:
 *   getNotificationSettings()       → GET /pengelola/pengaturan-notifikasi
 *   getNotificationSetting(id)      → GET /pengelola/pengaturan-notifikasi/:id
 *   saveNotificationSetting(id, …)  → PUT /pengelola/pengaturan-notifikasi/:id
 *                                     (422 + details.variables bila template memakai
 *                                     variabel tak dikenal)
 *
 * Pengingat otomatis dikirim terjadwal; notifikasi kejadian dikirim saat ada
 * kejadian di sistem. Template memakai variabel {nama_variabel} yang diganti
 * data sebenarnya saat dikirim.
 */

export const CHANNEL_LABEL: Record<Channel, string> = {
  whatsapp: "WhatsApp",
  email: "Email",
  aplikasi: "Notifikasi aplikasi",
}

export const TEMPLATE_MAX = 500

/* ---------- Ringkasan ---------- */

export function describeTiming(s: Pick<NotificationSetting, "timing" | "channel">) {
  const t = s.timing
  if (t.kind === "sebelum_sesi")
    return `${t.hoursBefore >= 24 ? `${t.hoursBefore / 24} hari` : `${t.hoursBefore} jam`} sebelum sesi · ${CHANNEL_LABEL[s.channel]}`
  if (t.kind === "setelah_sesi")
    return `tiap ${t.time} jika presensi ${t.daysAfter === 1 ? "kemarin" : `${t.daysAfter} hari lalu`} belum diisi · maks. ${t.maxRepeat} kali`
  return ""
}

export const describeSetting = (s: NotificationSetting) =>
  [s.recipient, s.group === "pengingat" ? describeTiming(s) : s.trigger].join(" · ")

/* ---------- Template ---------- */

/* Variabel yang dipakai template tetapi tidak tersedia */
export function unknownVariables(template: string, allowed: string[]) {
  const used = [...template.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1].trim())
  return [...new Set(used.filter((v) => !allowed.includes(v)))]
}

export const fillTemplate = (template: string, sample: Record<string, string>) =>
  template.replace(/\{([^{}]*)\}/g, (match, name: string) => sample[name.trim()] ?? match)

/* ---------- API ---------- */

/* Urut sesuai `sortOrder` di BE (pengingat dulu, lalu kejadian) */
export async function getNotificationSettings(): Promise<NotificationSetting[]> {
  const { data } = await httpClient.get<NotificationSetting[]>(
    "/pengelola/pengaturan-notifikasi"
  )
  return data
}

export const notificationSettingsQuery = () =>
  queryOptions({
    queryKey: ["pengaturan-notifikasi"],
    queryFn: getNotificationSettings,
  })

/* 404 dari BE (ID pengaturan tidak dikenal) */
export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getNotificationSetting(id: string): Promise<NotificationSetting> {
  const { data } = await httpClient.get<NotificationSetting>(
    `/pengelola/pengaturan-notifikasi/${encodeURIComponent(id)}`
  )
  return data
}

export const notificationSettingQuery = (id: string) =>
  queryOptions({
    queryKey: ["pengaturan-notifikasi", id],
    queryFn: () => getNotificationSetting(id),
  })

/* Isian sebagian boleh (mis. hanya `enabled` dari switch di daftar) */
export async function saveNotificationSetting(
  id: string,
  input: Partial<SettingInput>
): Promise<NotificationSetting> {
  const { data } = await httpClient.put<NotificationSetting>(
    `/pengelola/pengaturan-notifikasi/${encodeURIComponent(id)}`,
    input
  )
  return data
}

/*
 * 422 dari BE bila template memakai variabel yang tidak tersedia:
 * details = { variables: ["nama_x", …] }. Validasi DTO lain (details berupa
 * daftar field) tidak dihitung di sini (temuan #5).
 */
export function invalidTemplateVariables(error: unknown): string[] | null {
  if (!isApiError(error) || error.code !== "validation") return null
  const variables = (error.details as { variables?: unknown } | undefined)
    ?.variables
  return Array.isArray(variables) && variables.every((v) => typeof v === "string")
    ? variables
    : null
}
