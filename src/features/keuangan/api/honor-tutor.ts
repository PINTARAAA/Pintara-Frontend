import { queryOptions } from "@tanstack/react-query"

import { httpClient, isApiError, queryKeys } from "@/lib/api"
import type {
  HonorConfirmInput,
  HonorDetail,
  TutorHonorSummary,
} from "@/types/keuangan"

import { withProofUrls } from "./honor"

export async function getTutorHonors(): Promise<TutorHonorSummary[]> {
  const { data } = await httpClient.get<TutorHonorSummary[]>("/tutor/honor")
  return data
}

export const tutorHonorsQuery = () =>
  queryOptions({
    queryKey: queryKeys.honor.tutorList,
    queryFn: getTutorHonors,
  })

export async function getTutorHonor(monthParam: string): Promise<HonorDetail> {
  const { data } = await httpClient.get<HonorDetail>(
    `/tutor/honor/${encodeURIComponent(monthParam)}`
  )
  return withProofUrls(data)
}

export const tutorHonorQuery = (monthParam: string) =>
  queryOptions({
    queryKey: queryKeys.honor.tutorDetail(monthParam),
    queryFn: () => getTutorHonor(monthParam),
  })

export async function confirmTutorHonor(
  monthParam: string,
  input: HonorConfirmInput
): Promise<HonorDetail> {
  const note = input.note?.trim()
  const { data } = await httpClient.post<HonorDetail>(
    `/tutor/honor/${encodeURIComponent(monthParam)}/konfirmasi`,
    { received: input.received, ...(note && { note }) }
  )
  return withProofUrls(data)
}

export const isNotPaidError = (error: unknown) =>
  isApiError(error) && error.serverCode === "not_paid"
