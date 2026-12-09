import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  Consultation,
  ConsultationAccountResult,
  ConsultationStatus,
  ConsultationUpdate,
} from "@/types/konsultasi"

export async function getConsultations(): Promise<Consultation[]> {
  const { data } = await httpClient.get<Consultation[]>("/pengelola/konsultasi")
  return data
}

export const consultationsQuery = () =>
  queryOptions({
    queryKey: queryKeys.konsultasi.list,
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

export function existingAccountOf(error: unknown): string | null {
  if (!isApiError(error) || error.serverCode !== "already_processed")
    return null
  const id = (error.details as { accountId?: unknown } | undefined)?.accountId
  return typeof id === "string" ? id : ""
}

export const isMissingEmailError = (error: unknown) =>
  isApiError(error) && error.code === "validation"

export const CONSULTATION_TABS: {
  value: ConsultationStatus
  label: string
}[] = [
  { value: "baru", label: "Baru" },
  { value: "dihubungi", label: "Dihubungi" },
  { value: "jadi_akun", label: "Jadi akun" },
  { value: "ditutup", label: "Ditutup" },
]

export const needsSummary = (c: Consultation) =>
  [c.studentLevel, c.subjects.join(", "), c.district]
    .filter(Boolean)
    .join(" · ")
