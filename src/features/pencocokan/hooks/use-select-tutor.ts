import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { selectTutor } from "@/features/pencocokan/api"
import { isAlreadyProcessedError } from "@/features/verifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { Candidate } from "@/types/pencocokan"
import type { PengelolaRegistration } from "@/types/verifikasi"

type SelectTutorResult = {
  registration: PengelolaRegistration
  candidate: Candidate
}

function useSelectTutor({
  registrationId,
  backTo,
  onSaved,
}: {
  registrationId: string
  backTo: string
  onSaved: (result: SelectTutorResult) => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (candidate: Candidate) =>
      selectTutor(registrationId, candidate.tutorId).then((updated) => ({
        registration: updated,
        candidate,
      })),
    networkMode: "always",
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pencocokan.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.verifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      onSaved(result)
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Siswa sudah punya tutor", {
          description: "Pencocokan ini sudah disimpan sebelumnya.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.pencocokan.all,
        })
        navigate(backTo, { replace: true })
        return
      }
      toast.error("Pilihan tutor gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useSelectTutor }
