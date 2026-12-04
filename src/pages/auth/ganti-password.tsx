import { useQuery } from "@tanstack/react-query"

import { AuthLayout } from "@/components"
import { ChangePasswordForm, sessionQuery } from "@/features/auth"

/* /ganti-password · temuan #36 (belum ada frame Figma) */
export default function ChangePasswordRoute() {
  const { data: user } = useQuery(sessionQuery())
  const required = Boolean(user?.mustChangePassword)

  return (
    <AuthLayout
      title={required ? "Buat password baru" : "Ganti password"}
      description={
        required
          ? `Halo, ${user?.name.split(" ")[0] ?? ""}. Password sementara hanya untuk masuk pertama kali.`
          : "Ganti password akun PINTARA Anda."
      }
    >
      <ChangePasswordForm required={required} />
    </AuthLayout>
  )
}
