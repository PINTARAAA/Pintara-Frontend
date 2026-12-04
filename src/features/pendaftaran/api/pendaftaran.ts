import { queryOptions } from "@tanstack/react-query"

import type { PendaftaranInput } from "@/features/pendaftaran/schemas"
import { httpClient, isApiError } from "@/lib/api"
import type {
  PendaftaranDefaults,
  PendaftaranResult,
  Registration,
  RegistrationListResult,
  RegistrationStatusResult,
} from "@/types/pendaftaran"

/* 409 already_registered → ID pendaftaran aktif ("" bila BE tidak mengirimnya) */
export function alreadyRegisteredIdOf(error: unknown): string | null {
  if (!isApiError(error) || error.serverCode !== "already_registered") {
    return null
  }
  const id = (error.details as { registrationId?: unknown } | undefined)
    ?.registrationId
  return typeof id === "string" ? id : ""
}

export async function getPendaftaranDefaults(): Promise<PendaftaranDefaults> {
  const { data } = await httpClient.get<PendaftaranDefaults>(
    "/wali/pendaftaran/defaults"
  )
  return data
}

export const pendaftaranDefaultsQuery = () =>
  queryOptions({
    queryKey: ["pendaftaran", "defaults"],
    queryFn: getPendaftaranDefaults,
    staleTime: Infinity,
  })

export async function submitPendaftaran(
  input: PendaftaranInput
): Promise<PendaftaranResult> {
  const { data } = await httpClient.post<PendaftaranResult>(
    "/wali/pendaftaran",
    input
  )
  return data
}

/* 404 not_found: ?id= tidak dikenal atau milik wali lain */
export const isRegistrationNotFoundError = (error: unknown) =>
  isApiError(error) && error.code === "not_found"

export async function getRegistrationStatus(
  id?: string
): Promise<RegistrationStatusResult> {
  const { data } = await httpClient.get<RegistrationStatusResult>(
    id
      ? `/wali/pendaftaran/${encodeURIComponent(id)}`
      : "/wali/pendaftaran/terbaru"
  )
  return data
}

export const registrationStatusQuery = (id?: string) =>
  queryOptions({
    queryKey: ["pendaftaran", "status", id ?? "terbaru"],
    queryFn: () => getRegistrationStatus(id),
  })

/* Semua pendaftaran wali yang belum menjadi pasangan les, terbaru dulu */
export async function getOngoingRegistrations(): Promise<Registration[]> {
  const { data } = await httpClient.get<RegistrationListResult>(
    "/wali/pendaftaran",
    { params: { status: "berjalan" } }
  )
  return data.registrations
}

/* Kunci di bawah ["pendaftaran", "status"] agar ikut segar setelah submit */
export const ongoingRegistrationsQuery = () =>
  queryOptions({
    queryKey: ["pendaftaran", "status", "berjalan"],
    queryFn: getOngoingRegistrations,
  })

/* Pendaftaran wali yang ditolak, terbaru dulu */
export async function getRejectedRegistrations(): Promise<Registration[]> {
  const { data } = await httpClient.get<RegistrationListResult>(
    "/wali/pendaftaran",
    { params: { status: "ditolak" } }
  )
  return data.registrations
}

export const rejectedRegistrationsQuery = () =>
  queryOptions({
    queryKey: ["pendaftaran", "status", "ditolak"],
    queryFn: getRejectedRegistrations,
  })

/* ---------- Usulan jadwal dari pengelola (temuan #45) ---------- */

/*
 * Terima → hari/jam pendaftaran diganti usulan dan kembali ke antrean
 * pencocokan. Tolak → pengelola mendapat catatan (opsional). 409
 * already_processed bila usulan sudah dijawab atau sudah ada tutor.
 */
export async function acceptScheduleProposal(
  id: string
): Promise<RegistrationStatusResult> {
  const { data } = await httpClient.post<RegistrationStatusResult>(
    `/wali/pendaftaran/${encodeURIComponent(id)}/usulan-jadwal/terima`
  )
  return data
}

export async function declineScheduleProposal(
  id: string,
  note?: string
): Promise<RegistrationStatusResult> {
  const trimmed = note?.trim()
  const { data } = await httpClient.post<RegistrationStatusResult>(
    `/wali/pendaftaran/${encodeURIComponent(id)}/usulan-jadwal/tolak`,
    trimmed ? { note: trimmed } : {}
  )
  return data
}

export const isProposalAnsweredError = (error: unknown) =>
  isApiError(error) && error.serverCode === "already_processed"
