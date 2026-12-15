import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  createConsultationAccount,
  existingAccountOf,
  isDuplicateEmailError,
  isMissingEmailError,
} from "@/features/konsultasi/api"
import { showCredentialToast } from "@/features/manajemen-akun/lib"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useCreateConsultationAccount({
  consultationId,
  email,
}: {
  consultationId: string
  email: string | null
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => createConsultationAccount(consultationId),
    networkMode: "always",
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.konsultasi.all })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.manajemenAkun.all,
      })
      showCredentialToast(
        "Akun wali dibuat",
        result.credentialDelivery,
        navigate
      )
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.konsultasi.all })
      if (existingAccountOf(error) !== null) {
        toast.error("Akun sudah dibuat", {
          description:
            "Akun untuk konsultasi ini sudah ada. Status terbaru ditampilkan.",
        })
      } else if (isDuplicateEmailError(error)) {
        toast.error("Email sudah dipakai akun lain", {
          description: `${email} sudah terdaftar. Cari akunnya di Manajemen Akun.`,
        })
      } else if (isMissingEmailError(error)) {
        toast.error("Email belum diisi", {
          description:
            "Buat akun lewat Manajemen Akun dan lengkapi emailnya di sana.",
        })
      } else {
        toast.error("Akun gagal dibuat", {
          description: getErrorMessage(error),
        })
      }
    },
  })
}

export { useCreateConsultationAccount }
