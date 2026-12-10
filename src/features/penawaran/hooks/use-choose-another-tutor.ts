import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  alreadySentOfferId,
  chooseAnotherTutor,
  offerErrorCode,
} from "@/features/penawaran/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useChooseAnotherTutor(registrationId: string) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const matchingPath = `/pengelola/les/pencocokan/${registrationId}`

  return useMutation({
    mutationFn: () => chooseAnotherTutor(registrationId),
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pencocokan.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.verifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      navigate(matchingPath, { replace: true })
    },
    onError: (error) => {
      const sentOfferId = alreadySentOfferId(error)
      if (sentOfferId) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.penawaran.all,
        })
        navigate(`/pengelola/les/penawaran/${sentOfferId}`, { replace: true })
        return
      }
      if (offerErrorCode(error) === "no_match") {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.pencocokan.all,
        })
        navigate(matchingPath, { replace: true })
        return
      }
      toast.error("Gagal kembali ke kandidat", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useChooseAnotherTutor }
