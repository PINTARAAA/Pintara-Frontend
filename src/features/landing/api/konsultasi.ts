import { httpClient } from "@/lib/api"

/*
 * Formulir konsultasi calon wali di landing page (temuan #44).
 *
 *   submitConsultation(input) → POST /publik/konsultasi (tanpa token, 201)
 *
 * Dibatasi 5 kiriman per 15 menit per IP (429 → pesan rate_limited). BE
 * memberi tahu semua pengelola lewat notifikasi "Konsultasi baru dari
 * landing page", lalu pengelola menindaklanjutinya di
 * /pengelola/konsultasi.
 */
export type ConsultationRequest = {
  parentName: string
  whatsapp: string
  email?: string
  studentLevel?: string
  subjects?: string[]
  district?: string
  message?: string
}

export async function submitConsultation(input: ConsultationRequest) {
  const { data } = await httpClient.post<{ id: string }>(
    "/publik/konsultasi",
    input
  )
  return data
}
