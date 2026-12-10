import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  proposalConflictMessage,
  proposeSchedule,
} from "@/features/pencocokan/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"
import { DAYS } from "@/lib/constants"
import type { PengelolaRegistration } from "@/types/verifikasi"

type Errors = Partial<Record<"days" | "startTime", string>>

function useProposalForm(r: PengelolaRegistration, back: string) {
  const goBack = useGoBack(back)
  const queryClient = useQueryClient()
  const [days, setDays] = React.useState<string[]>([])
  const [startTime, setStartTime] = React.useState("")
  const [note, setNote] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})

  const send = useMutation({
    mutationFn: () => proposeSchedule(r.id, { days, startTime, note }),
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pencocokan.all })
      toast.success("Usulan jadwal terkirim", {
        description: `${r.parent.salutation} ${r.parent.name} mendapat notifikasi untuk menerima atau menolak.`,
      })
      goBack()
    },
    onError: (error) => {
      const conflict = proposalConflictMessage(error)
      if (conflict) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.pencocokan.candidates(r.id),
        })
        toast.warning("Usulan tidak bisa dikirim", { description: conflict })
        return
      }
      if (isApiError(error) && error.fieldErrors.days) {
        setErrors({ days: error.fieldErrors.days })
        return
      }
      toast.error("Usulan gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const toggleDay = (day: string, checked: boolean) => {
    setDays((prev) =>
      checked
        ? DAYS.filter((d) => d === day || prev.includes(d))
        : prev.filter((d) => d !== day)
    )
    setErrors((prev) => ({ ...prev, days: undefined }))
  }

  const chooseStartTime = (value: string | null) => {
    setStartTime(value ?? "")
    setErrors((prev) => ({ ...prev, startTime: undefined }))
  }

  const submit = () => {
    const next: Errors = {}
    if (days.length === 0) next.days = "Pilih minimal satu hari."
    if (!startTime) next.startTime = "Pilih jam mulai."
    setErrors(next)
    if (Object.keys(next).length === 0) send.mutate()
  }

  return {
    days,
    startTime,
    note,
    setNote,
    errors,
    toggleDay,
    chooseStartTime,
    send,
    submit,
    goBack,
  }
}

export { useProposalForm }
