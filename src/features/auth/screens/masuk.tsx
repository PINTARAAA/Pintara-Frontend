import { useNavigate, useSearchParams } from "react-router"

import { AuthLayout } from "@/components"
import { LoginForm } from "@/features/auth/components"
import type { LoginNotice } from "@/types/auth"

const NOTICES: LoginNotice[] = ["sesi-berakhir", "keluar"]

function Masuk() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const reason = params.get("alasan")
  const notice = NOTICES.find((n) => n === reason)

  return (
    <AuthLayout
      title="Masuk ke akun Anda"
      description="Gunakan email atau username dan password yang terdaftar."
      note="Belum punya akun? Akun dibuat oleh Pengelola LBB setelah pendaftaran diverifikasi."
    >
      <LoginForm
        notice={notice}
        onSuccess={() => navigate("/", { replace: true })}
      />
    </AuthLayout>
  )
}

export { Masuk }
