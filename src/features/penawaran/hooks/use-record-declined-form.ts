import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  offerErrorCode,
  offerQuery,
  recordDeclined,
} from "@/features/penawaran/api"
import {
  recordDeclinedSchema,
  type DeclineForm,
} from "@/features/penawaran/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { Offer } from "@/types/penawaran"

function useRecordDeclinedForm(
  offerId: string,
  onSaved: (offer: Offer) => void
) {
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const form = useForm<DeclineForm>({
    resolver: zodResolver(recordDeclinedSchema),
    mode: "onTouched",
    defaultValues: { note: "" },
  })
  const note = useWatch({ control: form.control, name: "note" }) ?? ""
  const reason = useWatch({ control: form.control, name: "reason" })

  const save = useMutation({
    mutationFn: (values: DeclineForm) => recordDeclined(offerId, values),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(offerQuery(offerId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.list })
      void queryClient.invalidateQueries({ queryKey: queryKeys.pencocokan.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.verifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      onSaved(updated)
    },
    onError: (error) => {
      if (offerErrorCode(error) === "already_answered") {
        toast.error("Jawaban tutor sudah dicatat", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.penawaran.all,
        })
        navigate(`/pengelola/les/penawaran/${offerId}`, { replace: true })
        return
      }
      toast.error("Penolakan gagal disimpan", {
        description: `${getErrorMessage(error)} Isian Anda tetap tersimpan.`,
      })
    },
  })

  return { form, note, reason, save, goBack }
}

export { useRecordDeclinedForm }
