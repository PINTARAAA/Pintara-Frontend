import { AuthLayout } from "@/components"
import { ForgotPasswordForm } from "@/features/auth/components"

function LupaPassword() {
  return (
    <AuthLayout
      title="Lupa password"
      description="Masukkan email atau username akun Anda. Kami kirimkan password sementara untuk masuk."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  )
}

export { LupaPassword }
