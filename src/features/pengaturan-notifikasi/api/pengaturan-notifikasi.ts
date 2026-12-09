import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  Channel,
  NotificationSetting,
  SettingInput,
} from "@/types/pengaturan-notifikasi"

export const CHANNEL_LABEL: Record<Channel, string> = {
  whatsapp: "WhatsApp",
  email: "Email",
  aplikasi: "Notifikasi aplikasi",
}

export const TEMPLATE_MAX = 500

export function describeTiming(
  s: Pick<NotificationSetting, "timing" | "channel">
) {
  const t = s.timing
  if (t.kind === "sebelum_sesi")
    return `${t.hoursBefore >= 24 ? `${t.hoursBefore / 24} hari` : `${t.hoursBefore} jam`} sebelum sesi · ${CHANNEL_LABEL[s.channel]}`
  if (t.kind === "setelah_sesi")
    return `tiap ${t.time} jika presensi ${t.daysAfter === 1 ? "kemarin" : `${t.daysAfter} hari lalu`} belum diisi · maks. ${t.maxRepeat} kali`
  return ""
}

export const describeSetting = (s: NotificationSetting) =>
  [s.recipient, s.group === "pengingat" ? describeTiming(s) : s.trigger].join(
    " · "
  )

export function unknownVariables(template: string, allowed: string[]) {
  const used = [...template.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1].trim())
  return [...new Set(used.filter((v) => !allowed.includes(v)))]
}

export const fillTemplate = (
  template: string,
  sample: Record<string, string>
) =>
  template.replace(
    /\{([^{}]*)\}/g,
    (match, name: string) => sample[name.trim()] ?? match
  )

export async function getNotificationSettings(): Promise<
  NotificationSetting[]
> {
  const { data } = await httpClient.get<NotificationSetting[]>(
    "/pengelola/pengaturan-notifikasi"
  )
  return data
}

export const notificationSettingsQuery = () =>
  queryOptions({
    queryKey: queryKeys.pengaturanNotifikasi.list,
    queryFn: getNotificationSettings,
  })

export const isNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getNotificationSetting(
  id: string
): Promise<NotificationSetting> {
  const { data } = await httpClient.get<NotificationSetting>(
    `/pengelola/pengaturan-notifikasi/${encodeURIComponent(id)}`
  )
  return data
}

export const notificationSettingQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.pengaturanNotifikasi.detail(id),
    queryFn: () => getNotificationSetting(id),
  })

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

export function invalidTemplateVariables(error: unknown): string[] | null {
  if (!isApiError(error) || error.code !== "validation") return null
  const variables = (error.details as { variables?: unknown } | undefined)
    ?.variables
  return Array.isArray(variables) &&
    variables.every((v) => typeof v === "string")
    ? variables
    : null
}
