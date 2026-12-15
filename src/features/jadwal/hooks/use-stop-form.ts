import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  isRoutineInactiveError,
  isStopRequestPendingError,
  submitStopRequest,
} from "@/features/jadwal/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"
import type { RoutineDetail } from "@/types/jadwal"
import type { StopRequestType } from "@/types/jadwal-les"

type Errors = Partial<
  Record<"type" | "effectiveFrom" | "until" | "reason", string>
>

function useStopForm(routine: Pick<RoutineDetail, "id">, back: string) {
  const goBack = useGoBack(back)
  const queryClient = useQueryClient()

  const [type, setType] = React.useState<StopRequestType | null>(null)
  const [effectiveFrom, setEffectiveFrom] = React.useState<Date | null>(null)
  const [until, setUntil] = React.useState<Date | null>(null)
  const [reason, setReason] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})
  const [pending, setPending] = React.useState<{ requestId?: string } | null>(
    null
  )
  const clear = (field: keyof Errors) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }))

  const send = useMutation({
    mutationFn: () =>
      submitStopRequest(routine.id, {
        type: type!,
        effectiveFrom: effectiveFrom!,
        until,
        reason,
      }),
    networkMode: "always",
    onSuccess: (request) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
      toast.success(
        request.type === "berhenti"
          ? "Pengajuan berhenti terkirim"
          : "Pengajuan cuti terkirim",
        {
          description:
            "Pengelola LBB akan meninjaunya. Jadwal tetap berjalan sampai disetujui.",
        }
      )
      goBack()
    },
    onError: (error) => {
      if (isStopRequestPendingError(error)) {
        const details = isApiError(error)
          ? (error.details as { requestId?: string } | undefined)
          : undefined
        setPending({ requestId: details?.requestId })
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      if (isRoutineInactiveError(error)) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
        toast.warning("Jadwal sudah tidak aktif", {
          description: "Les ini sudah selesai, jadi tidak perlu diajukan lagi.",
        })
        goBack()
        return
      }
      if (isApiError(error) && error.hasFieldErrors) {
        const next: Errors = {}
        for (const field of ["effectiveFrom", "until", "reason"] as const) {
          if (error.fieldErrors[field]) next[field] = error.fieldErrors[field]
        }
        setErrors(next)
        return
      }
      toast.error("Pengajuan gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = () => {
    const next: Errors = {}
    if (!type) next.type = "Pilih berhenti atau cuti."
    if (!effectiveFrom) {
      next.effectiveFrom =
        type === "cuti" ? "Pilih tanggal mulai cuti." : "Pilih tanggal berlaku."
    }
    if (type === "cuti") {
      if (!until) next.until = "Pilih tanggal selesai cuti."
      else if (effectiveFrom && until < effectiveFrom) {
        next.until = "Tanggal selesai harus setelah tanggal mulai."
      }
    }
    if (!reason.trim()) next.reason = "Tulis alasan pengajuan."
    setErrors(next)
    if (Object.keys(next).length === 0) send.mutate()
  }

  return {
    type,
    setType,
    effectiveFrom,
    setEffectiveFrom,
    until,
    setUntil,
    reason,
    setReason,
    errors,
    clear,
    pending,
    send,
    submit,
    goBack,
  }
}

export { useStopForm }
