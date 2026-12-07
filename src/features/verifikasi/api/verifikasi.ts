import { queryOptions } from "@tanstack/react-query"

import type { RegistrationEditInput } from "@/features/verifikasi/schemas"
import { httpClient, isApiError } from "@/lib/api"
import type {
  Level,
  PengelolaRegistration,
  RegistrationList,
  RegistrationStatus,
  RejectInput,
} from "@/types/verifikasi"

/*
 * Verifikasi Pendaftaran (pengelola) · Figma PINTARA → UI Screen →
 * Pengelola LBB → P2 · Verifikasi Pendaftaran
 *
 * Daftar, detail, verifikasi, dan tolak sudah memakai BE (`/pengelola/pendaftaran`).
 * Bagian mock di bawah masih dibaca modul jadwal-les sampai branch
 * integrasinya.
 */

/*
 * Bisa ditolak: masih menunggu verifikasi, atau sudah terverifikasi tetapi
 * belum ada tutor yang cocok (alternatif "Tolak pendaftaran" di P3).
 */
export const canReject = (r: PengelolaRegistration) =>
  r.status === "menunggu_verifikasi" ||
  (r.status === "terverifikasi" && !r.match)

/* Antre pencocokan: terverifikasi dan belum punya tutor */
export const needsTutor = (r: PengelolaRegistration) =>
  r.status === "terverifikasi" && !r.match

/* "Kelas 11 SMA" */
export const gradeLabel = (s: PengelolaRegistration["student"]) =>
  `Kelas ${s.grade} ${s.level}`

/* ---------- Error ---------- */

export const isNotFoundError = (error: unknown) =>
  (isApiError(error) && error.code === "not_found") ||
  error instanceof NotFoundError

/* 409 already_processed: sudah diverifikasi/ditolak (mis. oleh pengelola lain) */
export const isAlreadyProcessedError = (error: unknown) =>
  (isApiError(error) && error.serverCode === "already_processed") ||
  error instanceof AlreadyProcessedError

/* ---------- Daftar ---------- */

/*
 * `status` kosong = semua status dalam satu daftar (tabel Pendaftaran).
 * Butuh dukungan BE: tanpa `status`, `GET /pengelola/pendaftaran`
 * mengembalikan semua pendaftaran (lihat .docs/backend-pendaftaran-semua-status.md).
 * Bila BE belum diperbarui, `status` wajib diisi dan `undefined` akan
 * dikembalikan sebagai "menunggu_verifikasi" oleh BE.
 */
export async function getRegistrations(filter: {
  status?: RegistrationStatus
  query?: string
  level?: Level
}): Promise<RegistrationList> {
  const q = filter.query?.trim()
  const { data } = await httpClient.get<RegistrationList>(
    "/pengelola/pendaftaran",
    {
      params: {
        ...(filter.status && { status: filter.status }),
        ...(q && { q }),
        ...(filter.level && { level: filter.level }),
      },
    }
  )
  return data
}

export const registrationsQuery = (filter: {
  status?: RegistrationStatus
  query?: string
  level?: Level
}) =>
  queryOptions({
    queryKey: [
      "verifikasi",
      "daftar",
      filter.status ?? "semua",
      filter.query ?? "",
      filter.level ?? "semua",
    ],
    queryFn: () => getRegistrations(filter),
  })

/* ---------- Detail ---------- */

export async function getRegistration(
  id: string
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.get<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}`
  )
  return data
}

export const registrationQuery = (id: string) =>
  queryOptions({
    queryKey: ["verifikasi", "detail", id],
    queryFn: () => getRegistration(id),
  })

/* ---------- Aksi ---------- */

/* Verifikasi: BE membuat data siswa dan mengirim notifikasi ke wali */
export async function verifyRegistration(
  id: string
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.post<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}/verifikasi`
  )
  return data
}

/*
 * Perbaiki data sebelum verifikasi. 409 already_processed bila pendaftaran
 * sudah diverifikasi/ditolak (data terkunci). `grade` seperti "7 SMP".
 */
export async function updateRegistration(
  id: string,
  input: RegistrationEditInput
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.put<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}`,
    {
      studentName: input.studentName.trim(),
      grade: input.grade,
      school: input.school.trim(),
      address: input.address.trim(),
      parentName: input.parentName.trim(),
      parentSalutation: input.parentSalutation,
      parentPhone: input.parentPhone.trim(),
      subjects: input.subjects,
      days: input.days,
      startTime: input.startTime,
      frequency: input.frequency,
      notes: input.notes.trim(),
    }
  )
  return data
}

export async function rejectRegistration(
  id: string,
  input: RejectInput
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.post<PengelolaRegistration>(
    `/pengelola/pendaftaran/${encodeURIComponent(id)}/tolak`,
    { reason: input.reason, message: input.message.trim() }
  )
  return data
}

/* ---------- Mock sementara (dibaca modul jadwal-les) ---------- */

export class NotFoundError extends Error {
  constructor() {
    super("Pendaftaran tidak ditemukan.")
    this.name = "NotFoundError"
  }
}

export class AlreadyProcessedError extends Error {
  constructor() {
    super("Pendaftaran sudah diproses.")
    this.name = "AlreadyProcessedError"
  }
}
