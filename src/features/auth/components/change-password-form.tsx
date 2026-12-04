import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"

import {
  AlertBanner,
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  PasswordInput,
  toast,
} from "@/components"
import {
  changePassword,
  isInvalidPasswordError,
  newPasswordErrorOf,
} from "@/features/auth/api"
import { logout } from "@/features/akun/api"
import {
  changePasswordSchema,
  type ChangePasswordFormInput,
} from "@/features/auth/schemas"
import { getErrorMessage } from "@/lib/api"

/*
 * Ganti password (temuan #36) · `/ganti-password`. Belum ada frame Figma;
 * pola mengikuti form Masuk (AuthLayout).
 *
 * Dua keadaan:
 *   - wajib (`mustChangePassword`): setelah masuk dengan password sementara.
 *     Semua layar lain dialihkan ke sini; satu-satunya jalan keluar selain
 *     menyimpan adalah Keluar.
 *   - sukarela: dari layar Akun / Lainnya; ada tombol Batal.
 *
 * Password saat ini → password baru (min. 8, beda dari yang lama) →
 * ulangi. 400 invalid_password / 422 newPassword ditampilkan di kolomnya.
 */
function ChangePasswordForm({ required }: { required: boolean }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const form = useForm<ChangePasswordFormInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  })
  const { errors, isSubmitting } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      toast.success("Password berhasil diganti", {
        description: "Gunakan password baru saat masuk berikutnya.",
      })
      navigate("/", { replace: true })
    } catch (error) {
      const newPasswordError = newPasswordErrorOf(error)
      if (isInvalidPasswordError(error)) {
        form.setError(
          "currentPassword",
          {
            /*
             * BUG-28: password sementara dari Lupa Password dihapus BE saat
             * dipakai masuk dan tidak diterima di sini. Arahkan ke jalan
             * yang masih berfungsi sampai BE memperbaikinya.
             */
            message: required
              ? "Password tidak cocok. Bila Anda masuk lewat Lupa Password, password sementara itu belum bisa dipakai di sini: masukkan password lama Anda, atau minta Pengelola LBB mereset password."
              : "Password saat ini salah.",
          },
          { shouldFocus: true }
        )
      } else if (newPasswordError) {
        form.setError(
          "newPassword",
          { message: newPasswordError.replace(/\.?$/, ".") },
          { shouldFocus: true }
        )
      } else {
        form.setError("root", { message: getErrorMessage(error) })
      }
    }
  })

  const signOut = async () => {
    await logout()
    queryClient.clear()
    navigate("/masuk?alasan=keluar", { replace: true })
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-ns-2xl">
      {required && (
        <AlertBanner
          status="info"
          title="Anda masuk dengan password sementara"
          description="Demi keamanan akun, buat password baru sebelum melanjutkan."
        />
      )}
      {errors.root?.message && (
        <AlertBanner status="error" title={errors.root.message} />
      )}

      <div className="flex flex-col gap-ns-l">
        <Field>
          <FieldLabel htmlFor="current-password">Password saat ini</FieldLabel>
          <PasswordInput
            id="current-password"
            autoComplete="current-password"
            placeholder="Masukkan password saat ini"
            aria-invalid={errors.currentPassword ? true : undefined}
            aria-describedby={
              errors.currentPassword
                ? "current-password-error"
                : required
                  ? "current-password-help"
                  : undefined
            }
            {...form.register("currentPassword")}
          />
          {errors.currentPassword ? (
            <FieldError id="current-password-error">
              {errors.currentPassword.message}
            </FieldError>
          ) : (
            required && (
              <FieldDescription id="current-password-help">
                Password sementara yang Anda pakai untuk masuk.
              </FieldDescription>
            )
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor="new-password">Password baru</FieldLabel>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            aria-invalid={errors.newPassword ? true : undefined}
            aria-describedby={
              errors.newPassword ? "new-password-error" : "new-password-help"
            }
            {...form.register("newPassword")}
          />
          {errors.newPassword ? (
            <FieldError id="new-password-error">
              {errors.newPassword.message}
            </FieldError>
          ) : (
            <FieldDescription id="new-password-help">
              Minimal 8 karakter dan berbeda dari password saat ini.
            </FieldDescription>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor="confirm-password">Ulangi password baru</FieldLabel>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            placeholder="Ketik ulang password baru"
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={
              errors.confirmPassword ? "confirm-password-error" : undefined
            }
            {...form.register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <FieldError id="confirm-password-error">
              {errors.confirmPassword.message}
            </FieldError>
          )}
        </Field>
      </div>

      <div className="flex flex-col gap-ns-m">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Simpan Password"}
        </Button>
        {required ? (
          <Button variant="tertiary" onClick={signOut}>
            Keluar
          </Button>
        ) : (
          <Button
            variant="tertiary"
            onClick={() =>
              window.history.length > 1 ? navigate(-1) : navigate("/")
            }
          >
            Batal
          </Button>
        )}
      </div>
    </form>
  )
}

export { ChangePasswordForm }
