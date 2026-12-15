import * as React from "react"
import { useMutation, useQuery } from "@tanstack/react-query"

import { reverseGeocode, searchLocations } from "@/features/lokasi/api"
import type {
  Coordinates,
  LocationCandidate,
  PickedLocation,
} from "@/types/lokasi"

/** Pusat peta awal: Bangkalan. */
export const DEFAULT_CENTER: Coordinates = { lat: -7.0456, lng: 112.7378 }
const MIN_QUERY = 3
const DEBOUNCE_MS = 600

function useDebounced<T>(value: T, delay: number) {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

/**
 * Logika pemilih lokasi: pencarian alamat (debounce, sesuai anjuran BE untuk
 * Nominatim) dan reverse geocode saat pin dipindah. Hasil geocoding kosong
 * bukan error: BE membalas 200 dengan null bila Nominatim tidak aktif.
 */
function useLocationPicker({
  onPick,
}: {
  onPick: (location: PickedLocation) => void
}) {
  const [text, setText] = React.useState("")
  const query = useDebounced(text.trim(), DEBOUNCE_MS)
  const enabled = query.length >= MIN_QUERY

  const search = useQuery({
    queryKey: ["lokasi", "cari", query],
    queryFn: () => searchLocations(query),
    enabled,
    staleTime: 5 * 60 * 1000,
  })

  const reverse = useMutation({
    mutationFn: ({ lat, lng }: Coordinates) => reverseGeocode(lat, lng),
  })

  const pickCandidate = (candidate: LocationCandidate) => {
    setText("")
    onPick({
      lat: candidate.lat,
      lng: candidate.lng,
      address: candidate.address,
      district: candidate.district,
      city: candidate.city,
    })
  }

  const pickPoint = async ({ lat, lng }: Coordinates) => {
    // Pin langsung dipindah; alamat menyusul bila geocoding tersedia.
    onPick({ lat, lng, address: null, district: null, city: null })
    try {
      const result = await reverse.mutateAsync({ lat, lng })
      onPick({
        lat,
        lng,
        address: result.address,
        district: result.district,
        city: result.city,
      })
    } catch {
      // Koordinat tetap tersimpan tanpa alamat.
    }
  }

  return {
    text,
    setText,
    candidates: enabled ? (search.data ?? []) : [],
    searching: enabled && search.isFetching,
    searchFailed: enabled && search.isError,
    noResult: enabled && search.isSuccess && search.data.length === 0,
    resolving: reverse.isPending,
    pickCandidate,
    pickPoint,
  }
}

export { useLocationPicker }
