import { redirect } from "react-router"

import { sessionQuery } from "@/features/auth/api"
import { getAccessToken, queryClient } from "@/lib/api"
import type { AuthUser, Role } from "@/types/auth"

async function requireUser(): Promise<AuthUser> {
  const hadToken = Boolean(getAccessToken())
  const user = await queryClient.ensureQueryData(sessionQuery())

  if (!user) {
    queryClient.removeQueries({ queryKey: sessionQuery().queryKey })
    throw redirect(hadToken ? "/masuk?alasan=sesi-berakhir" : "/masuk")
  }
  return user
}

/*
 * Temuan #36: akun yang masuk dengan password sementara
 * (`mustChangePassword`) diarahkan ke /ganti-password sebelum bisa membuka
 * layar mana pun.
 */
export async function requireSession(): Promise<Role> {
  const user = await requireUser()
  if (user.mustChangePassword) throw redirect("/ganti-password")
  return user.role
}

/* /ganti-password: cukup sudah masuk (tanpa pengalihan wajib ganti) */
export async function requirePasswordChangeAccess() {
  await requireUser()
  return null
}

/*
 * Peran pengguna yang sudah masuk, atau null untuk tamu (tanpa token) —
 * dipakai "/" untuk memilih Landing page atau Beranda. Token kedaluwarsa
 * tetap diarahkan ke /masuk dengan pemberitahuan sesi berakhir.
 */
export async function getSessionRole(): Promise<Role | null> {
  if (!getAccessToken()) return null
  return requireSession()
}

export async function requireRole(role: Role) {
  const current = await requireSession()
  if (current !== role) throw redirect("/")
  return null
}

export async function redirectIfAuthenticated() {
  if (!getAccessToken()) return null

  const user = await queryClient.ensureQueryData(sessionQuery())
  if (user) throw redirect("/")

  queryClient.removeQueries({ queryKey: sessionQuery().queryKey })
  return null
}
