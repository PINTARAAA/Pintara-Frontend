export type Coordinates = { lat: number; lng: number }

/** Hasil geocoding BE; `null` bila Nominatim nonaktif atau tidak menemukan. */
export type ReverseResult = Coordinates & {
  address: string | null
  district: string | null
  city: string | null
}

export type LocationCandidate = Coordinates & {
  placeId: string
  address: string
  district: string | null
  city: string | null
}

/** Titik yang dipilih pengguna di peta atau lewat pencarian. */
export type PickedLocation = Coordinates & {
  address: string | null
  district: string | null
  city: string | null
}
