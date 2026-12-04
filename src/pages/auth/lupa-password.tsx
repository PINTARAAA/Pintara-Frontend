import { AuthLayout } from "@/components"
import { ForgotPasswordForm } from "@/features/auth"

/* /lupa-password · temuan #36 (belum ada frame Figma) */
export default function ForgotPasswordRoute() {
  return (
    <AuthLayout
      title="Lupa password"
      description="Masukkan email atau username akun Anda. Kami kirimkan password sementara untuk masuk."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  )
}
