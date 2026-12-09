import * as React from "react"

import type { UploadStatus } from "@/components"
import {
  uploadDocumentation,
  validateDocumentation,
} from "@/features/presensi/api"

export type DocState = {
  file: File | null
  status: UploadStatus
  progress: number
  error: string | null
}

const EMPTY_DOC: DocState = {
  file: null,
  status: "idle",
  progress: 0,
  error: null,
}

/**
 * Unggah dokumentasi sesi langsung saat file dipilih. Unggahan yang masih
 * berjalan dibatalkan saat file diganti, dihapus, atau komponen dilepas.
 */
function useDocumentationUpload({
  onError,
  onClear,
}: {
  onError: (message: string) => void
  onClear: () => void
}) {
  const [doc, setDoc] = React.useState<DocState>(EMPTY_DOC)
  const [url, setUrl] = React.useState<string | undefined>()
  const cancelUpload = React.useRef<(() => void) | null>(null)

  React.useEffect(() => () => cancelUpload.current?.(), [])

  const select = (file: File) => {
    cancelUpload.current?.()
    const invalid = validateDocumentation(file)
    if (invalid) {
      setDoc({ file, status: "error", progress: 0, error: invalid })
      onError(invalid)
      return
    }
    onClear()
    setUrl(undefined)
    setDoc({ file, status: "uploading", progress: 0, error: null })
    cancelUpload.current = uploadDocumentation(file, {
      onProgress: (progress) => setDoc((d) => ({ ...d, progress })),
      onDone: (uploaded) => {
        setUrl(uploaded.url)
        setDoc((d) => ({ ...d, status: "success", progress: 100 }))
      },
      onError: (reason) => {
        const message = `Unggahan gagal. ${reason}`
        setDoc((d) => ({ ...d, status: "error", error: message }))
        onError(message)
      },
    })
  }

  const remove = () => {
    cancelUpload.current?.()
    setDoc(EMPTY_DOC)
    setUrl(undefined)
    onClear()
  }

  /** Pesan error validasi saat formulir disimpan; `undefined` bila siap. */
  const validationError = (): string | undefined => {
    if (doc.status === "idle") return "Dokumentasi sesi wajib diunggah."
    if (doc.status === "error") return doc.error ?? "Unggahan gagal."
    if (doc.status === "uploading")
      return "Tunggu hingga file selesai diunggah."
    return undefined
  }

  const attachment =
    doc.file && doc.status === "success"
      ? { name: doc.file.name, size: doc.file.size, url }
      : undefined

  return { state: doc, select, remove, validationError, attachment }
}

export { useDocumentationUpload }
