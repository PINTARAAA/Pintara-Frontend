import { AuthLayout } from "@/components"
import { ForgotPasswordForm } from "@/features/auth"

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
