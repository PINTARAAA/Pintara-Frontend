import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link as RouterLink } from "react-router"

import {
  AlertBanner,
  Button,
  Field,
  FieldError,
  FieldLabel,
  Input,
} from "@/components"
import { forgotPassword } from "@/features/auth/api"
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/features/auth/schemas"
import { getErrorMessage } from "@/lib/api"

/*
 * Lupa password (temuan #36) · `/lupa-password`. Belum ada frame Figma;
 * pola mengikuti form Masuk (AuthLayout).
 *
 * Email/username → POST /auth/lupa-password (selalu 204, jadi pesan
 * berhasil tidak menyebut apakah akunnya ada) → kartu "Periksa email atau
 * WhatsApp Anda": password sementara berlaku 30 menit, password lama tetap
 * bisa dipakai, setelah masuk wajib membuat password baru.
 */
function ForgotPasswordForm() {
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  })
  const { errors, isSubmitting } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    setFailure(null)
    try {
      await forgotPassword(values.identifier)
      setSentTo(values.identifier.trim())
    } catch (error) {
      setFailure(getErrorMessage(error))
    }
  })

  if (sentTo) {
    return (
      <div className="flex flex-col gap-ns-2xl">
        <AlertBanner
          status="success"
          title="Periksa email atau WhatsApp Anda"
          description={`Bila ${sentTo} terdaftar, password sementara sudah dikirim ke email akun tersebut (atau WhatsApp bila tidak ada email). Password ini berlaku 30 menit dan hanya bisa dipakai sekali.`}
        />
        <ul className="flex list-disc flex-col gap-ns-s pl-ns-l text-caption leading-normal text-grayscale-text-body">
          <li>Password lama Anda tetap bisa dipakai bila ternyata masih ingat.</li>
          <li>Setelah masuk dengan password sementara, Anda diminta membuat password baru.</li>
          <li>Tidak menerima pesan? Hubungi Pengelola LBB.</li>
        </ul>
        <div className="flex flex-col gap-ns-m">
          <Button size="lg" nativeButton={false} render={<RouterLink to="/masuk" />}>
            Kembali ke Halaman Masuk
          </Button>
          <Button
            variant="tertiary"
            onClick={() => {
              setSentTo(null)
              form.reset({ identifier: sentTo })
            }}
          >
            Kirim ulang
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-ns-2xl">
      {failure && <AlertBanner status="error" title={failure} />}

      <Field>
        <FieldLabel htmlFor="forgot-identifier">Email atau Username</FieldLabel>
        <Input
          id="forgot-identifier"
          autoComplete="username"
          placeholder="Masukkan email atau username"
          aria-invalid={errors.identifier ? true : undefined}
          aria-describedby={
            errors.identifier ? "forgot-identifier-error" : undefined
          }
          {...form.register("identifier")}
        />
        {errors.identifier && (
          <FieldError id="forgot-identifier-error">
            {errors.identifier.message}
          </FieldError>
        )}
      </Field>

      <div className="flex flex-col gap-ns-m">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Mengirim…" : "Kirim Password Sementara"}
        </Button>
        <Button variant="tertiary" nativeButton={false} render={<RouterLink to="/masuk" />}>
          Kembali ke Halaman Masuk
        </Button>
      </div>
    </form>
  )
}

export { ForgotPasswordForm }
