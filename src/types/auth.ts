export type Role = "wali" | "tutor" | "pengelola"

export type AuthUser = {
  name: string
  role: Role
  /* Foto profil (temuan #52) */
  avatarUrl: string | null
  /* Masuk dengan password sementara: wajib ganti dulu (temuan #36) */
  mustChangePassword: boolean
}

export type LoginNotice = "sesi-berakhir" | "keluar"

export type LoginErrorCode = "invalid_credentials" | "account_inactive"
