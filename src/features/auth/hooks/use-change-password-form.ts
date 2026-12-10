import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { logout } from "@/features/akun/api"
import {
  changePassword,
  isInvalidPasswordError,
  newPasswordErrorOf,
} from "@/features/auth/api"
import {
  changePasswordSchema,
  type ChangePasswordFormInput,
} from "@/features/auth/schemas"
import { getErrorMessage } from "@/lib/api"

function useChangePasswordForm(required: boolean) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const form = useForm<ChangePasswordFormInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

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
            message: required
              ? "Password tidak cocok. Masukkan password sementara yang Anda pakai untuk masuk (dari email atau WhatsApp)."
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

  return { form, onSubmit, signOut }
}

export { useChangePasswordForm }
