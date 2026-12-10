import * as React from "react"
import { useMutation } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  validateAvatarFile,
  type AvatarUploadResult,
} from "@/features/akun/api/foto"
import { getErrorMessage } from "@/lib/api"

function useProfilePhoto({
  upload,
  remove,
  onChanged,
}: {
  upload: (
    file: File,
    onProgress: (percent: number) => void
  ) => Promise<AvatarUploadResult>
  remove?: () => Promise<void>
  onChanged: () => void
}) {
  const [preview, setPreview] = React.useState<string | null>(null)
  const [progress, setProgress] = React.useState(0)

  React.useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview]
  )

  const uploadMutation = useMutation({
    mutationFn: (file: File) => upload(file, setProgress),
    onMutate: (file) => {
      setProgress(0)
      setPreview(URL.createObjectURL(file))
    },
    onSuccess: () => {
      toast.success("Foto profil diperbarui")
      onChanged()
    },
    onError: (error) =>
      toast.error("Foto gagal diunggah", {
        description: getErrorMessage(
          error,
          "Periksa koneksi Anda, lalu coba lagi."
        ),
      }),
    onSettled: () => setPreview(null),
  })

  const removeMutation = useMutation({
    mutationFn: () => remove!(),
    onSuccess: () => {
      toast.success("Foto profil dihapus")
      onChanged()
    },
    onError: (error) =>
      toast.error("Foto gagal dihapus", {
        description: getErrorMessage(
          error,
          "Periksa koneksi Anda, lalu coba lagi."
        ),
      }),
  })

  const busy = uploadMutation.isPending || removeMutation.isPending

  const pickFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    const invalid = validateAvatarFile(file)
    if (invalid) {
      toast.error("Foto tidak dapat dipakai", { description: invalid })
      return
    }
    uploadMutation.mutate(file)
  }

  return { preview, progress, uploadMutation, removeMutation, busy, pickFile }
}

export { useProfilePhoto }
