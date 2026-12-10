import { useNavigate } from "react-router"

import {
  AlertBanner,
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  PasswordInput,
} from "@/components"
import { useChangePasswordForm } from "@/features/auth/hooks"

function ChangePasswordForm({ required }: { required: boolean }) {
  const navigate = useNavigate()
  const { form, onSubmit, signOut } = useChangePasswordForm(required)
  const { errors, isSubmitting } = form.formState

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
          <FieldLabel htmlFor="confirm-password">
            Ulangi password baru
          </FieldLabel>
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
