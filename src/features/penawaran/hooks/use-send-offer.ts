import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { offerErrorCode, offerQuery, sendOffer } from "@/features/penawaran/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useSendOffer({
  registrationId,
  message,
  onUnavailable,
}: {
  registrationId: string
  message: string
  onUnavailable: () => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => sendOffer(registrationId, message),
    networkMode: "always",
    onSuccess: (offer) => {
      queryClient.setQueryData(offerQuery(offer.id).queryKey, offer)
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success("Penawaran terkirim", {
        description: `Notifikasi terkirim ke ${offer.tutor.shortName}.`,
      })
      navigate(`/pengelola/les/penawaran/${offer.id}`, { replace: true })
    },
    onError: (error) => {
      if (offerErrorCode(error) === "tutor_unavailable") {
        onUnavailable()
        return
      }
      toast.error("Penawaran gagal dikirim", {
        description: `${getErrorMessage(error)} Pesan Anda tetap tersimpan.`,
      })
    },
  })
}

export { useSendOffer }
