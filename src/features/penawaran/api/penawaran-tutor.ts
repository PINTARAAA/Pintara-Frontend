import { queryOptions } from "@tanstack/react-query"

import { httpClient } from "@/lib/api"
import type { DeclineInput, Offer, TutorOfferList } from "@/types/penawaran"

/*
 * Penawaran Mengajar (tutor) · Figma PINTARA → UI Screen → Tutor →
 * T8 · Penawaran Mengajar
 *
 * Temuan #41: tutor melihat dan menjawab sendiri penawaran dari pengelola.
 *
 * Sudah memakai BE:
 *   getTutorOffers()            → GET /tutor/penawaran
 *   getTutorOffer(id)           → GET /tutor/penawaran/:id
 *   acceptTutorOffer(id)        → POST /tutor/penawaran/:id/terima
 *   declineTutorOffer(id, input) → POST /tutor/penawaran/:id/tolak
 *
 * Semua endpoint hanya untuk penawaran milik tutor yang login (penawaran
 * tutor lain → 404). terima/tolak memakai ulang logika pengelola, jadi
 * dampaknya sama: wali diberi tahu dan siswa masuk antrean Atur Jadwal,
 * atau siswa kembali ke antrean pencocokan.
 * 409 already_answered bila sudah dijawab (oleh tutor atau pengelola).
 */

/* Menunggu jawaban (terbaru dulu) · riwayat (answeredAt terbaru dulu) */
export async function getTutorOffers(): Promise<TutorOfferList> {
  const { data } = await httpClient.get<TutorOfferList>("/tutor/penawaran")
  return data
}

export const tutorOffersQuery = () =>
  queryOptions({
    queryKey: ["penawaran", "tutor", "daftar"],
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
    queryKey: ["penawaran", "tutor", "detail", id],
    queryFn: () => getTutorOffer(id),
  })

export async function acceptTutorOffer(id: string): Promise<Offer> {
  const { data } = await httpClient.post<Offer>(
    `/tutor/penawaran/${encodeURIComponent(id)}/terima`
  )
  return data
}

/* 422 VALIDATION_ERROR (field reason) bila reason tidak dikenal */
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
