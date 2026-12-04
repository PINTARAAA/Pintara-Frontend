import { z } from "zod"

/* Lupa password: cukup email atau username */
export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, "Email atau username wajib diisi."),
})

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

/*
 * Ganti password. Aturan BE: minimal 8 karakter dan berbeda dari password
 * saat ini; konfirmasi hanya dicek di FE.
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter."),
    confirmPassword: z.string().min(1, "Ulangi password baru."),
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "Password baru harus berbeda dari password saat ini.",
  })
  .refine((v) => v.confirmPassword === v.newPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi tidak sama dengan password baru.",
  })

export type ChangePasswordFormInput = z.infer<typeof changePasswordSchema>
