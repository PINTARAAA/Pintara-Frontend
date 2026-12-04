import { httpClient, isApiError, queryClient } from "@/lib/api"
import type { AuthUser } from "@/types/auth"

import { sessionQuery } from "./session"

/*
 * Ganti & lupa password (temuan #36).
 *
 *   changePassword(input)       → POST /auth/ganti-password (butuh token, 204)
 *   forgotPassword(identifier)  → POST /auth/lupa-password (tanpa token, 204)
 *
 * Lupa password selalu 204 agar keberadaan akun tidak terbuka. Password
 * sementara berlaku 30 menit dan berdampingan dengan password lama (BUG-04);
 * begitu dipakai masuk, ia menggantikan password lama (BUG-28).
 */
export type ChangePasswordInput = {
  currentPassword: string
  newPassword: string
}

export async function changePassword(input: ChangePasswordInput) {
  await httpClient.post("/auth/ganti-password", input)
  /* Setelah berhasil BE menurunkan mustChangePassword; samakan cache sesi */
  queryClient.setQueryData<AuthUser | null>(sessionQuery().queryKey, (user) =>
    user ? { ...user, mustChangePassword: false } : user
  )
}

export async function forgotPassword(identifier: string) {
  await httpClient.post("/auth/lupa-password", {
    identifier: identifier.trim(),
  })
}

/* 400 invalid_password: password saat ini salah */
export const isInvalidPasswordError = (error: unknown) =>
  isApiError(error) && error.serverCode === "invalid_password"

/* 422 dengan field newPassword (terlalu pendek / sama dengan yang lama) */
export function newPasswordErrorOf(error: unknown): string | null {
  if (!isApiError(error)) return null
  return error.fieldErrors.newPassword ?? null
}
