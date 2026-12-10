import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  acceptTutorOffer,
  offerErrorCode,
  tutorOfferQuery,
} from "@/features/penawaran/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { Offer } from "@/types/penawaran"

function useAcceptTutorOffer({
  offerId,
  onAccepted,
  onAlreadyAnswered,
}: {
  offerId: string
  onAccepted: (offer: Offer) => void
  onAlreadyAnswered: () => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => acceptTutorOffer(offerId),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorOfferQuery(offerId).queryKey, updated)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.penawaran.tutorList,
      })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      onAccepted(updated)
    },
    onError: (error) => {
      if (offerErrorCode(error) === "already_answered") {
        toast.error("Penawaran sudah dijawab", {
          description: "Status terbaru ditampilkan.",
        })
        onAlreadyAnswered()
        return
      }
      toast.error("Jawaban gagal dikirim", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useAcceptTutorOffer }
