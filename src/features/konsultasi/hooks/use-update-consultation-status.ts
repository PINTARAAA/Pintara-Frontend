import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { updateConsultation } from "@/features/konsultasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { ConsultationStatus } from "@/types/konsultasi"

const STATUS_TOAST: Record<ConsultationStatus, string> = {
  baru: "Konsultasi ditandai baru",
  dihubungi: "Konsultasi ditandai sudah dihubungi",
  jadi_akun: "Akun wali dibuat",
  ditutup: "Konsultasi ditutup",
}

function useUpdateConsultationStatus(consultationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (status: ConsultationStatus) =>
      updateConsultation(consultationId, { status }),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.konsultasi.all })
      toast.success(STATUS_TOAST[updated.status])
    },
    onError: (error) =>
      toast.error("Status gagal diubah", {
        description: getErrorMessage(error),
      }),
  })
}

export { useUpdateConsultationStatus }
