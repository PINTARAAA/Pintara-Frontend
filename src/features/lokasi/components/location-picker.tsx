import * as React from "react"
import { MapPinIcon } from "lucide-react"

import { Input } from "@/components"
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  useMap,
} from "@/components/ui/map"
import { DEFAULT_CENTER, useLocationPicker } from "@/features/lokasi/hooks"
import type { Coordinates, PickedLocation } from "@/types/lokasi"

function ClickToPlace({ onPlace }: { onPlace: (point: Coordinates) => void }) {
  const { map } = useMap()
  const handler = React.useRef(onPlace)
  React.useEffect(() => {
    handler.current = onPlace
  })
  React.useEffect(() => {
    if (!map) return
    const onClick = (e: { lngLat: { lat: number; lng: number } }) =>
      handler.current({ lat: e.lngLat.lat, lng: e.lngLat.lng })
    map.on("click", onClick)
    return () => {
      map.off("click", onClick)
    }
  }, [map])
  return null
}

function FlyTo({ point }: { point: Coordinates | null }) {
  const { map } = useMap()
  React.useEffect(() => {
    if (map && point) {
      map.flyTo({
        center: [point.lng, point.lat],
        zoom: Math.max(map.getZoom(), 15),
      })
    }
  }, [map, point])
  return null
}

/**
 * Cari alamat atau tandai titik di peta. Mengembalikan koordinat beserta
 * alamat/kecamatan/kota dari BE; alamat bisa null bila geocoding nonaktif.
 */
function LocationPicker({
  value,
  onChange,
  invalid,
}: {
  value: Coordinates | null
  onChange: (location: PickedLocation) => void
  invalid?: boolean
}) {
  const picker = useLocationPicker({ onPick: onChange })
  const [flyTarget, setFlyTarget] = React.useState<Coordinates | null>(null)
  const center = value ?? DEFAULT_CENTER

  return (
    <div className="flex flex-col gap-ns-m">
      <div className="relative">
        <Input
          value={picker.text}
          onChange={(e) => picker.setText(e.target.value)}
          placeholder="Cari alamat atau nama tempat"
          aria-label="Cari lokasi di peta"
          aria-invalid={invalid ? true : undefined}
          autoComplete="off"
        />
        {picker.text.trim().length >= 3 && (
          <ul
            role="listbox"
            aria-label="Hasil pencarian lokasi"
            className="absolute inset-x-0 top-full z-10 mt-ns-xs max-h-56 overflow-auto rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default shadow-lg"
          >
            {picker.searching && (
              <li className="p-ns-m text-caption text-grayscale-text-caption">
                Mencari…
              </li>
            )}
            {picker.searchFailed && (
              <li className="p-ns-m text-caption text-grayscale-text-negative">
                Pencarian gagal. Tandai lokasi langsung di peta.
              </li>
            )}
            {picker.noResult && (
              <li className="p-ns-m text-caption text-grayscale-text-caption">
                Alamat tidak ditemukan. Tandai lokasi langsung di peta.
              </li>
            )}
            {picker.candidates.map((candidate) => (
              <li key={candidate.placeId} role="option" aria-selected="false">
                <button
                  type="button"
                  className="hover:bg-grayscale-surface-hover w-full p-ns-m text-left text-subtitle"
                  onClick={() => {
                    setFlyTarget({ lat: candidate.lat, lng: candidate.lng })
                    picker.pickCandidate(candidate)
                  }}
                >
                  {candidate.address}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div
        className="h-64 overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default"
        aria-label="Peta lokasi"
      >
        <Map center={[center.lng, center.lat]} zoom={value ? 15 : 12}>
          <MapControls showZoom />
          <ClickToPlace onPlace={(point) => void picker.pickPoint(point)} />
          <FlyTo point={flyTarget} />
          {value && (
            <MapMarker
              longitude={value.lng}
              latitude={value.lat}
              draggable
              onDragEnd={(point) => void picker.pickPoint(point)}
            >
              <MarkerContent>
                <MapPinIcon className="size-8 fill-primary-surface-default text-primary-text-link" />
              </MarkerContent>
            </MapMarker>
          )}
        </Map>
      </div>
      <p className="text-caption leading-normal text-grayscale-text-caption">
        {picker.resolving
          ? "Mencari alamat titik ini…"
          : value
            ? "Geser pin atau klik peta untuk mengubah titik."
            : "Klik peta untuk menandai lokasi les."}
      </p>
    </div>
  )
}

export { LocationPicker }
