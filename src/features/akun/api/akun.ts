import { queryOptions } from "@tanstack/react-query"

import { clearAccessToken, httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  AccountContactInput,
  PengelolaMenu,
  ScheduleConflict,
  TutorAccount,
  TutorAvailabilityInput,
  WaliAccount,
} from "@/types/akun"

export async function getWaliAccount(): Promise<WaliAccount> {
  const { data } = await httpClient.get<WaliAccount>("/wali/akun")
  return data
}

export const waliAccountQuery = () =>
  queryOptions({
    queryKey: queryKeys.akun.wali,
    queryFn: getWaliAccount,
    staleTime: 5 * 60_000,
  })

export async function getTutorAccount(): Promise<TutorAccount> {
  const { data } = await httpClient.get<TutorAccount>("/tutor/akun")
  return data
}

export const tutorAccountQuery = () =>
  queryOptions({
    queryKey: queryKeys.akun.tutor,
    queryFn: getTutorAccount,
    staleTime: 5 * 60_000,
  })

const contactBody = (input: AccountContactInput) => ({
  whatsapp: input.whatsapp.trim(),
  email: input.email.trim().toLowerCase(),
  address: input.address.trim(),
  lat: input.lat,
  lng: input.lng,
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

export async function updateAvailability(
  input: TutorAvailabilityInput
): Promise<TutorAccount> {
  const { data } = await httpClient.put<TutorAccount>("/tutor/ketersediaan", {
    days: input.days,
    availableFrom: input.availableFrom,
    availableUntil: input.availableUntil,
    subjectIds: input.subjectIds,
    levels: input.levels,
  })
  return data
}

export const isDuplicateEmail = (error: unknown) =>
  isApiError(error) &&
  error.serverCode === "duplicate_field" &&
  (error.details as { field?: unknown } | undefined)?.field === "email"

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
    queryKey: queryKeys.akun.pengelola,
    queryFn: getPengelolaMenu,
  })

export async function logout() {
  try {
    await httpClient.post("/auth/logout")
  } catch {
  } finally {
    clearAccessToken()
  }
}
