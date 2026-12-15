import { queryOptions } from "@tanstack/react-query"

import { httpClient, queryKeys } from "@/lib/api"
import type { DeclineInput, Offer, TutorOfferList } from "@/types/penawaran"

export async function getTutorOffers(): Promise<TutorOfferList> {
  const { data } = await httpClient.get<TutorOfferList>("/tutor/penawaran")
  return data
}

export const tutorOffersQuery = () =>
  queryOptions({
    queryKey: queryKeys.penawaran.tutorList,
    queryFn: getTutorOffers,
  })

export async function getTutorOffer(id: string): Promise<Offer> {
  const { data } = await httpClient.get<Offer>(
    `/tutor/penawaran/${encodeURIComponent(id)}`
  )
  return data
}

export const tutorOfferQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.penawaran.tutorDetail(id),
    queryFn: () => getTutorOffer(id),
  })

export async function acceptTutorOffer(id: string): Promise<Offer> {
  const { data } = await httpClient.post<Offer>(
    `/tutor/penawaran/${encodeURIComponent(id)}/terima`
  )
  return data
}

export async function declineTutorOffer(
  id: string,
  input: DeclineInput
): Promise<Offer> {
  const { data } = await httpClient.post<Offer>(
    `/tutor/penawaran/${encodeURIComponent(id)}/tolak`,
    {
      reason: input.reason,
      ...(input.note.trim() && { note: input.note.trim() }),
    }
  )
  return data
}
