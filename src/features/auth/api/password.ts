import { httpClient, isApiError, queryClient } from "@/lib/api"
import type { AuthUser } from "@/types/auth"

import { sessionQuery } from "./session"

export type ChangePasswordInput = {
  currentPassword: string
  newPassword: string
}

export async function changePassword(input: ChangePasswordInput) {
  await httpClient.post("/auth/ganti-password", input)
  queryClient.setQueryData<AuthUser | null>(sessionQuery().queryKey, (user) =>
    user ? { ...user, mustChangePassword: false } : user
  )
}

export async function forgotPassword(identifier: string) {
  await httpClient.post("/auth/lupa-password", {
    identifier: identifier.trim(),
  })
}

export const isInvalidPasswordError = (error: unknown) =>
  isApiError(error) && error.serverCode === "invalid_password"

export function newPasswordErrorOf(error: unknown): string | null {
  if (!isApiError(error)) return null
  return error.fieldErrors.newPassword ?? null
}
