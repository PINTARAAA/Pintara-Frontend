import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  DeclineInput,
  DeclineReason,
  Offer,
  OfferDraft,
  OfferList,
} from "@/types/penawaran"
import type { PengelolaRegistration } from "@/types/verifikasi"
import { DECLINE_REASONS } from "@/features/penawaran/lib"

export type OfferErrorCode =
  "tutor_unavailable" | "already_answered" | "no_match" | "already_sent"

const OFFER_ERROR_CODES: readonly OfferErrorCode[] = [
  "tutor_unavailable",
  "already_answered",
  "no_match",
  "already_sent",
]

export function offerErrorCode(error: unknown): OfferErrorCode | null {
  if (!isApiError(error)) return null
  const code = error.serverCode as OfferErrorCode | undefined
  return code && OFFER_ERROR_CODES.includes(code) ? code : null
}

export function alreadySentOfferId(error: unknown): string | null {
  if (offerErrorCode(error) !== "already_sent" || !isApiError(error)) {
    return null
  }
  const id = (error.details as { offerId?: unknown } | undefined)?.offerId
  return typeof id === "string" ? id : null
}

export async function getOffers(): Promise<OfferList> {
  const { data } = await httpClient.get<OfferList>("/pengelola/penawaran")
  return data
}

export const offersQuery = () =>
  queryOptions({ queryKey: queryKeys.penawaran.list, queryFn: getOffers })

export async function getOfferDraft(
  registrationId: string
): Promise<OfferDraft> {
  const { data } = await httpClient.get<OfferDraft>(
    `/pengelola/penawaran/draf/${encodeURIComponent(registrationId)}`
  )
  return data
}

export const offerDraftQuery = (registrationId: string) =>
  queryOptions({
    queryKey: queryKeys.penawaran.draft(registrationId),
    queryFn: () => getOfferDraft(registrationId),
    staleTime: 0,
  })

export async function sendOffer(
  registrationId: string,
  message: string
): Promise<Offer> {
  const { data } = await httpClient.post<Offer>("/pengelola/penawaran", {
    registrationId,
    ...(message.trim() && { message: message.trim() }),
  })
  return data
}

export async function chooseAnotherTutor(
  registrationId: string
): Promise<PengelolaRegistration> {
  const { data } = await httpClient.delete<PengelolaRegistration>(
    `/pengelola/pencocokan/${encodeURIComponent(registrationId)}`
  )
  return data
}

export async function getOffer(id: string): Promise<Offer> {
  const { data } = await httpClient.get<Offer>(
    `/pengelola/penawaran/${encodeURIComponent(id)}`
  )
  return data
}

export const offerQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.penawaran.detail(id),
    queryFn: () => getOffer(id),
  })

export async function recordAccepted(id: string): Promise<Offer> {
  const { data } = await httpClient.post<Offer>(
    `/pengelola/penawaran/${encodeURIComponent(id)}/diterima`
  )
  return data
}

export async function recordDeclined(
  id: string,
  input: DeclineInput
): Promise<Offer> {
  const { data } = await httpClient.post<Offer>(
    `/pengelola/penawaran/${encodeURIComponent(id)}/ditolak`,
    {
      reason: input.reason,
      ...(input.note.trim() && { note: input.note.trim() }),
    }
  )
  return data
}

export const declineLabel = (reason: DeclineReason) =>
  DECLINE_REASONS.find((r) => r.value === reason)?.label ?? "Lainnya"
