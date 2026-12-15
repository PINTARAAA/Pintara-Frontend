import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { updateConsultation } from "@/features/konsultasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useSaveConsultationNote(consultationId: string, note: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => updateConsultation(consultationId, { note }),
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.konsultasi.all })
      toast.success("Catatan disimpan")
    },
    onError: (error) =>
      toast.error("Catatan gagal disimpan", {
        description: getErrorMessage(error),
      }),
  })
}

export { useSaveConsultationNote }
