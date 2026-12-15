import { useMutation } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { resetPassword } from "@/features/manajemen-akun/api"
import { showCredentialToast } from "@/features/manajemen-akun/lib"
import { getErrorMessage } from "@/lib/api"

function useResetPassword(accountId: string) {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => resetPassword(accountId),
    networkMode: "always",
    onSuccess: ({ credentialDelivery }) =>
      showCredentialToast("Password direset", credentialDelivery, navigate),
    onError: (error) =>
      toast.error("Password gagal direset", {
        description: getErrorMessage(error),
      }),
  })
}

export { useResetPassword }
