import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CameraIcon } from "lucide-react"

import {
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
} from "@/components"
import {
  AVATAR_ACCEPT,
  deleteAvatar,
  uploadAvatar,
  validateAvatarFile,
  type AvatarUploadResult,
} from "@/features/akun/api/foto"
import { InitialsAvatar } from "@/features/dashboard/components"
import { getErrorMessage } from "@/lib/api"
import { cn } from "@/lib/styles"

/*
 * Avatar yang bisa diketuk untuk "Ganti foto" / "Hapus foto" (temuan #52).
 * Dipakai di kartu Akun ketiga peran dan Profil Tutor (pengelola).
 *
 * Saat mengunggah, foto pilihan langsung tampil sebagai pratinjau dengan
 * progres persen di atasnya; bila gagal, avatar kembali ke foto lama.
 * Pemanggil memuat ulang data (onChanged) setelah unggah/hapus berhasil.
 */
function ProfilePhotoButton({
  name,
  initials,
  avatarUrl,
  upload,
  remove,
  onChanged,
  className,
}: {
  name: string
  initials: string
  avatarUrl?: string | null
  upload: (
    file: File,
    onProgress: (percent: number) => void
  ) => Promise<AvatarUploadResult>
  /* Tidak diisi = menu "Hapus foto" disembunyikan */
  remove?: () => Promise<void>
  onChanged: () => void
  className?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [progress, setProgress] = React.useState(0)
  const [confirmRemove, setConfirmRemove] = React.useState(false)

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

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={busy}
          aria-label={`Ubah foto profil ${name}`}
          className={cn(
            "relative shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-wait",
            className
          )}
        >
          {preview ? (
            <span className="relative flex size-full overflow-hidden rounded-full">
              <img src={preview} alt="" className="size-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-caption font-bold text-white">
                {progress}%
              </span>
            </span>
          ) : (
            <InitialsAvatar
              initials={initials}
              src={avatarUrl}
              className="size-full text-[length:inherit]"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border-2 border-grayscale-surface-default bg-primary-surface-default text-primary-text-label"
          >
            <CameraIcon className="size-3.5" />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-auto min-w-44">
          <DropdownMenuGroup>
            <DropdownMenuItem
              className="min-h-12"
              onClick={() => inputRef.current?.click()}
            >
              {avatarUrl ? "Ganti foto" : "Tambah foto"}
            </DropdownMenuItem>
            {avatarUrl && remove && (
              <DropdownMenuItem
                variant="destructive"
                className="min-h-12"
                onClick={() => setConfirmRemove(true)}
              >
                Hapus foto
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={inputRef}
        type="file"
        accept={AVATAR_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={pickFile}
      />

      <ConfirmDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        tone="destructive"
        title="Hapus foto profil?"
        description="Avatar akan kembali menampilkan inisial nama."
        confirmLabel="Hapus Foto"
        onConfirm={async () => {
          await removeMutation.mutateAsync().catch(() => undefined)
        }}
      />
    </>
  )
}

/*
 * Foto profil milik pengguna yang login (PUT/DELETE /auth/me/foto). Setelah
 * berubah, data akun, sesi, dan Beranda dimuat ulang agar foto baru tampil.
 */
function OwnProfilePhoto({
  name,
  initials,
  avatarUrl,
  className,
}: {
  name: string
  initials: string
  avatarUrl: string | null
  className?: string
}) {
  const queryClient = useQueryClient()
  return (
    <ProfilePhotoButton
      name={name}
      initials={initials}
      avatarUrl={avatarUrl}
      upload={uploadAvatar}
      remove={deleteAvatar}
      onChanged={() => {
        void queryClient.invalidateQueries({ queryKey: ["akun"] })
        void queryClient.invalidateQueries({ queryKey: ["auth", "me"] })
        void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      }}
      className={className}
    />
  )
}

export { OwnProfilePhoto, ProfilePhotoButton }
