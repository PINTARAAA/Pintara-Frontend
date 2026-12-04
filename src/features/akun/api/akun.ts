import { queryOptions } from "@tanstack/react-query"

import { clearAccessToken, httpClient, isApiError } from "@/lib/api"
import type {
  AccountContactInput,
  PengelolaMenu,
  ScheduleConflict,
  TutorAccount,
  TutorAvailability,
  WaliAccount,
} from "@/types/akun"

/*
 * Akun sendiri (wali, tutor, pengelola).
 *
 * Sudah memakai BE:
 *   getWaliAccount / updateWaliAccount   → GET · PUT /wali/akun
 *   getTutorAccount / updateTutorAccount → GET · PUT /tutor/akun
 *   updateAvailability                   → PUT /tutor/ketersediaan
 *   getPengelolaMenu                     → GET /pengelola/lainnya
 *
 * PUT akun (temuan #48) hanya menerima whatsapp dan email; nama, username,
 * dan password tetap diurus pengelola. 409 duplicate_field bila email sudah
 * dipakai akun lain.
 */

export async function getWaliAccount(): Promise<WaliAccount> {
  const { data } = await httpClient.get<WaliAccount>("/wali/akun")
  return data
}

export const waliAccountQuery = () =>
  queryOptions({
    queryKey: ["akun", "wali"],
    queryFn: getWaliAccount,
    staleTime: 5 * 60_000,
  })

export async function getTutorAccount(): Promise<TutorAccount> {
  const { data } = await httpClient.get<TutorAccount>("/tutor/akun")
  return data
}

export const tutorAccountQuery = () =>
  queryOptions({
    queryKey: ["akun", "tutor"],
    queryFn: getTutorAccount,
    staleTime: 5 * 60_000,
  })

const contactBody = (input: AccountContactInput) => ({
  whatsapp: input.whatsapp.trim(),
  email: input.email.trim().toLowerCase(),
})

export async function updateWaliAccount(
  input: AccountContactInput
): Promise<WaliAccount> {
  const { data } = await httpClient.put<WaliAccount>(
    "/wali/akun",
    contactBody(input)
  )
  return data
}

export async function updateTutorAccount(
  input: AccountContactInput
): Promise<TutorAccount> {
  const { data } = await httpClient.put<TutorAccount>(
    "/tutor/akun",
    contactBody(input)
  )
  return data
}

/*
 * Ketersediaan mengajar (temuan #48). BE menolak dengan 409 active_schedule
 * bila ketersediaan baru membuat jadwal aktif tidak bisa diajar lagi.
 */
export async function updateAvailability(
  input: TutorAvailability
): Promise<TutorAccount> {
  const { data } = await httpClient.put<TutorAccount>(
    "/tutor/ketersediaan",
    input
  )
  return data
}

/* 409 duplicate_field (email) dari BE */
export const isDuplicateEmail = (error: unknown) =>
  isApiError(error) &&
  error.serverCode === "duplicate_field" &&
  (error.details as { field?: unknown } | undefined)?.field === "email"

/* Daftar jadwal bentrok dari 409 active_schedule; null untuk error lain */
export function scheduleConflictsOf(error: unknown): ScheduleConflict[] | null {
  if (!isApiError(error) || error.serverCode !== "active_schedule") return null
  const schedules = (error.details as { schedules?: unknown } | undefined)
    ?.schedules
  return Array.isArray(schedules) ? (schedules as ScheduleConflict[]) : []
}

export async function getPengelolaMenu(): Promise<PengelolaMenu> {
  const { data } = await httpClient.get<PengelolaMenu>("/pengelola/lainnya")
  return data
}

export const pengelolaMenuQuery = () =>
  queryOptions({
    queryKey: ["akun", "pengelola"],
    queryFn: getPengelolaMenu,
  })

export async function logout() {
  try {
    await httpClient.post("/auth/logout")
  } catch {
    /* token tetap dihapus walau server tidak terjangkau */
  } finally {
    clearAccessToken()
  }
}
