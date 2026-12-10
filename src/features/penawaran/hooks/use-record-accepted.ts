import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  offerErrorCode,
  offerQuery,
  recordAccepted,
} from "@/features/penawaran/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { Offer } from "@/types/penawaran"

function useRecordAccepted({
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
    mutationFn: () => recordAccepted(offerId),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(offerQuery(offerId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.list })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      onAccepted(updated)
    },
    onError: (error) => {
      if (offerErrorCode(error) === "already_answered") {
        toast.error("Jawaban tutor sudah dicatat", {
          description: "Status terbaru ditampilkan.",
        })
        onAlreadyAnswered()
        return
      }
      toast.error("Jawaban gagal dicatat", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useRecordAccepted }
