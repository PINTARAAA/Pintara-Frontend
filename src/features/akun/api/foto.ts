import { httpClient } from "@/lib/api"

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const
export const AVATAR_ACCEPT = AVATAR_TYPES.join(",")
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024

const UPLOAD_TIMEOUT_MS = 60_000

export function validateAvatarFile(file: File): string | null {
  if (!AVATAR_TYPES.includes(file.type as (typeof AVATAR_TYPES)[number])) {
    return "Gunakan foto berformat JPG, PNG, atau WebP."
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return "Ukuran foto maksimal 2 MB."
  }
  return null
}

export type AvatarUploadResult = { avatarUrl: string }

export async function putAvatar(
  path: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<AvatarUploadResult> {
  const form = new FormData()
  form.append("file", file)
  const { data } = await httpClient.put<AvatarUploadResult>(path, form, {
    timeout: UPLOAD_TIMEOUT_MS,
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    },
  })
  return data
}

export function uploadAvatar(
  file: File,
  onProgress?: (percent: number) => void
): Promise<AvatarUploadResult> {
  return putAvatar("/auth/me/foto", file, onProgress)
}

export async function deleteAvatar(): Promise<void> {
  await httpClient.delete("/auth/me/foto")
}
