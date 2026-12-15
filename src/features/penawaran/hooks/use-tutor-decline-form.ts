import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  declineTutorOffer,
  offerErrorCode,
  tutorOfferQuery,
} from "@/features/penawaran/api"
import {
  tutorDeclineSchema,
  type DeclineForm,
} from "@/features/penawaran/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { Offer } from "@/types/penawaran"

function useTutorDeclineForm(
  offerId: string,
  backTo: string,
  onSent: (offer: Offer) => void
) {
  const navigate = useNavigate()
  const goBack = useGoBack(backTo)
  const queryClient = useQueryClient()
  const form = useForm<DeclineForm>({
    resolver: zodResolver(tutorDeclineSchema),
    mode: "onTouched",
    defaultValues: { note: "" },
  })
  const note = useWatch({ control: form.control, name: "note" }) ?? ""
  const reason = useWatch({ control: form.control, name: "reason" })

  const send = useMutation({
    mutationFn: (values: DeclineForm) => declineTutorOffer(offerId, values),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorOfferQuery(offerId).queryKey, updated)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.penawaran.tutorList,
      })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      onSent(updated)
    },
    onError: (error) => {
      if (offerErrorCode(error) === "already_answered") {
        toast.error("Penawaran sudah dijawab", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.penawaran.tutorAll,
        })
        navigate(backTo, { replace: true })
        return
      }
      toast.error("Penolakan gagal dikirim", {
        description: `${getErrorMessage(error)} Isian Anda tetap tersimpan.`,
      })
    },
  })

  return { form, note, reason, send, goBack }
}

export { useTutorDeclineForm }
