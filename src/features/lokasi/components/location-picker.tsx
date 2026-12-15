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
import { isSameAddress } from "@/features/lokasi/lib/address-similarity"
import type { Coordinates, PickedLocation } from "@/types/lokasi"
import { cn } from "@/lib/styles"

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
 * Satu kolom alamat dengan peta. Mengetik mencari kandidat alamat; memilih
 * kandidat, mengeklik peta, atau menggeser pin mengisi alamat dan koordinat
 * sekaligus. Alamat tetap bisa disunting setelahnya.
 */
function AddressLocationField({
  id,
  address,
  onAddressChange,
  onBlur,
  coordinates,
  onLocationPick,
  onLocationClear,
  inputProps,
  mapClassName,
}: {
  id: string
  address: string
  onAddressChange: (address: string) => void
  onBlur?: () => void
  coordinates: Coordinates | null
  onLocationPick: (location: PickedLocation) => void
  /** Dipanggil saat alamat diketik ulang hingga tak cocok dengan titik di peta. */
  onLocationClear: () => void
  inputProps?: React.ComponentProps<typeof Input>
  mapClassName?: string
}) {
  const [open, setOpen] = React.useState(false)
  const [flyTarget, setFlyTarget] = React.useState<Coordinates | null>(null)
  const pickedAddress = React.useRef<string | null>(null)
  const picker = useLocationPicker({
    text: open ? address : "",
    onPick: (location) => {
      pickedAddress.current = location.address
      onLocationPick(location)
    },
  })
  const center = coordinates ?? DEFAULT_CENTER
  const showList = open && address.trim().length >= 3

  return (
    <div className="flex flex-col gap-ns-m">
      <div className="relative">
        <Input
          {...inputProps}
          id={id}
          value={address}
          autoComplete="off"
          onChange={(e) => {
            const typed = e.target.value
            onAddressChange(typed)
            setOpen(true)
            // Alamat berganti total: titik lama tidak lagi relevan.
            const picked = pickedAddress.current
            if (coordinates && picked && !isSameAddress(typed, picked)) {
              pickedAddress.current = null
              onLocationClear()
            }
          }}
          onBlur={() => {
            setTimeout(() => setOpen(false), 150)
            onBlur?.()
          }}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        />
        {showList && (
          <ul
            role="listbox"
            aria-label="Saran alamat"
            className="absolute inset-x-0 top-full z-10 mt-ns-xs max-h-56 overflow-auto rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default shadow-lg"
          >
            {picker.searching && (
              <li className="p-ns-m text-caption text-grayscale-text-caption">
                Mencari alamat…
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
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setOpen(false)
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
        className={cn(
          "h-64 overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default",
          mapClassName
        )}
        aria-label="Peta lokasi"
      >
        <Map center={[center.lng, center.lat]} zoom={coordinates ? 15 : 12}>
          <MapControls showZoom />
          <ClickToPlace onPlace={(point) => void picker.pickPoint(point)} />
          <FlyTo point={flyTarget} />
          {coordinates && (
            <MapMarker
              longitude={coordinates.lng}
              latitude={coordinates.lat}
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
          : coordinates
            ? "Geser pin atau klik peta untuk mengubah titik."
            : "Ketik alamat, atau klik peta untuk menandai lokasi."}
      </p>
    </div>
  )
}

export { AddressLocationField }
