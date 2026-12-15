import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  isAlreadyProcessedError,
  registrationQuery,
  verifyRegistration,
} from "@/features/verifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useVerifyRegistration(
  registrationId: string,
  onAlreadyProcessed: () => void
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => verifyRegistration(registrationId),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(
        registrationQuery(registrationId).queryKey,
        updated
      )
      void queryClient.invalidateQueries({
        queryKey: queryKeys.verifikasi.listAll,
      })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success("Pendaftaran terverifikasi", {
        description: `Data siswa dibuat. Notifikasi terkirim ke ${updated.parent.name}.`,
      })
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Pendaftaran sudah diproses", {
          description: "Status terbaru ditampilkan.",
        })
        onAlreadyProcessed()
        void queryClient.invalidateQueries({
          queryKey: queryKeys.verifikasi.listAll,
        })
      } else {
        toast.error("Verifikasi gagal", {
          description: getErrorMessage(error),
        })
      }
    },
  })
}

export { useVerifyRegistration }
