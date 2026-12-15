import * as React from "react"
import { useFormContext } from "react-hook-form"

import type { PendaftaranInput } from "@/features/pendaftaran/schemas"
import type { PickedLocation } from "@/types/lokasi"

/**
 * Menyambungkan pemilih lokasi ke isian alamat. Alamat dari peta mengisi
 * otomatis selama kolom masih kosong atau isinya hasil isian otomatis
 * sebelumnya. Bila pengguna sudah mengetik alamat sendiri, alamat dari peta
 * hanya ditawarkan sebagai saran agar ketikannya tidak tertimpa.
 */
function useAddressFromMap() {
  const { getValues, setValue } = useFormContext<PendaftaranInput>()
  const autofilled = React.useRef<string | null>(null)
  const [suggestion, setSuggestion] = React.useState<string | null>(null)

  const writeAddress = (address: string) => {
    autofilled.current = address
    setValue("address", address, { shouldDirty: true, shouldValidate: true })
  }

  const onPick = (location: PickedLocation) => {
    setValue("lat", location.lat, { shouldDirty: true })
    setValue("lng", location.lng, { shouldDirty: true })
    if (!location.address) return
    const current = getValues("address").trim()
    if (!current || current === autofilled.current) {
      writeAddress(location.address)
      setSuggestion(null)
    } else if (current !== location.address) {
      setSuggestion(location.address)
    }
  }

  const applySuggestion = () => {
    if (!suggestion) return
    writeAddress(suggestion)
    setSuggestion(null)
  }

  return { onPick, suggestion, applySuggestion }
}

export { useAddressFromMap }
