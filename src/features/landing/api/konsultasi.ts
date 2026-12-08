import { httpClient } from "@/lib/api"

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
