import { httpClient } from "@/lib/api"
import type { LocationCandidate, ReverseResult } from "@/types/lokasi"

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<ReverseResult> {
  const { data } = await httpClient.get<ReverseResult>("/lokasi/reverse", {
    params: { lat, lng },
  })
  return data
}

export async function searchLocations(
  q: string,
  limit = 5
): Promise<LocationCandidate[]> {
  const { data } = await httpClient.get<LocationCandidate[]>("/lokasi/search", {
    params: { q, limit },
  })
  return data
}
