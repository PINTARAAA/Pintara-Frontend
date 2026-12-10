import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate, useSearchParams } from "react-router"

import { toast } from "@/components"
import {
  isAlreadyProcessedError,
  registrationQuery,
  rejectRegistration,
} from "@/features/verifikasi/api"
import { rejectionTemplate } from "@/features/verifikasi/lib"
import {
  REASON_VALUES,
  rejectSchema,
  type RejectForm,
} from "@/features/verifikasi/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { PengelolaRegistration, RejectReason } from "@/types/verifikasi"

function useRejectForm(registration: PengelolaRegistration) {
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const initialReason = REASON_VALUES.find((r) => r === params.get("alasan"))
  const form = useForm<RejectForm>({
    resolver: zodResolver(rejectSchema),
    mode: "onTouched",
    defaultValues: {
      reason: initialReason,
      message: initialReason
        ? rejectionTemplate(initialReason, registration)
        : "",
    },
  })
  const message = useWatch({ control: form.control, name: "message" }) ?? ""
  const detailPath = `/pengelola/pendaftaran/${registration.id}`

  const changeReason = (
    next: RejectReason,
    previous: RejectReason | undefined
  ) => {
    const current = form.getValues("message").trim()
    const untouched =
      !current ||
      (previous && current === rejectionTemplate(previous, registration))
    if (untouched) {
      form.setValue("message", rejectionTemplate(next, registration), {
        shouldValidate: form.formState.isSubmitted,
      })
    }
  }

  const submit = useMutation({
    mutationFn: (values: RejectForm) =>
      rejectRegistration(registration.id, values),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(
        registrationQuery(registration.id).queryKey,
        updated
      )
      void queryClient.invalidateQueries({
        queryKey: queryKeys.verifikasi.listAll,
      })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success("Pendaftaran ditolak", {
        description: `Pesan penolakan terkirim ke ${updated.parent.name}.`,
      })
      navigate(detailPath, { replace: true })
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Pendaftaran sudah diproses", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.verifikasi.all,
        })
        navigate(detailPath, { replace: true })
        return
      }
      toast.error("Penolakan gagal dikirim", {
        description: `${getErrorMessage(error)} Isian Anda tetap tersimpan.`,
      })
    },
  })

  return { form, message, changeReason, submit, goBack }
}

export { useRejectForm }
