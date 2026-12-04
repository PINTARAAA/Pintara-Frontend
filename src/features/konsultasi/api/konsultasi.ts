import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError } from "@/lib/api"
import type {
  Consultation,
  ConsultationAccountResult,
  ConsultationStatus,
  ConsultationUpdate,
} from "@/types/konsultasi"

/*
 * Konsultasi calon wali (temuan #44) · endpoint pengelola:
 *   getConsultations()            → GET   /pengelola/konsultasi
 *   updateConsultation(id, input) → PATCH /pengelola/konsultasi/:id
 *   createConsultationAccount(id) → POST  /pengelola/konsultasi/:id/akun
 *
 * BE belum punya GET detail, jadi layar detail memilih dari daftar (semua
 * status sekaligus, terbaru dulu). Daftarnya kecil dan tab menghitung
 * jumlah per status dari hasil yang sama.
 */
export async function getConsultations(): Promise<Consultation[]> {
  const { data } = await httpClient.get<Consultation[]>("/pengelola/konsultasi")
  return data
}

export const consultationsQuery = () =>
  queryOptions({
    queryKey: ["konsultasi", "daftar"],
    queryFn: getConsultations,
  })

export async function updateConsultation(
  id: string,
  input: ConsultationUpdate,
): Promise<Consultation> {
  const { data } = await httpClient.patch<Consultation>(
    `/pengelola/konsultasi/${encodeURIComponent(id)}`,
    {
      ...(input.status && { status: input.status }),
      ...(input.note !== undefined && { note: input.note.trim() }),
    },
  )
  return data
}

/*
 * Buat akun wali dari konsultasi; password sementara dikirim lewat
 * `credentialDelivery` (temuan #36). Error:
 *   422 VALIDATION_ERROR field "email" → konsultasi belum punya email
 *   409 duplicate_field                → email sudah dipakai akun lain
 *   409 already_processed              → akun sudah dibuat (details.accountId)
 */
export async function createConsultationAccount(
  id: string,
): Promise<ConsultationAccountResult> {
  const { data } = await httpClient.post<ConsultationAccountResult>(
    `/pengelola/konsultasi/${encodeURIComponent(id)}/akun`,
  )
  return data
}

export const isDuplicateEmailError = (error: unknown) =>
  isApiError(error) && error.serverCode === "duplicate_field"

/* ID akun yang sudah dibuat dari 409 already_processed; null untuk error lain */
export function existingAccountOf(error: unknown): string | null {
  if (!isApiError(error) || error.serverCode !== "already_processed")
    return null
  const id = (error.details as { accountId?: unknown } | undefined)?.accountId
  return typeof id === "string" ? id : ""
}

export const isMissingEmailError = (error: unknown) =>
  isApiError(error) && error.code === "validation"

/* Urutan tab dan label singkatnya */
export const CONSULTATION_TABS: {
  value: ConsultationStatus
  label: string
}[] = [
  { value: "baru", label: "Baru" },
  { value: "dihubungi", label: "Dihubungi" },
  { value: "jadi_akun", label: "Jadi akun" },
  { value: "ditutup", label: "Ditutup" },
]

/* "SMP · Matematika, IPA · Bangkalan" — bagian kosong dilewati */
export const needsSummary = (c: Consultation) =>
  [c.studentLevel, c.subjects.join(", "), c.district]
    .filter(Boolean)
    .join(" · ")
