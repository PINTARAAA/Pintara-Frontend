import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { isOpenChangeRequestError } from "@/features/jadwal/api"
import {
  withCurrentSchedule,
  type ScheduleChangeInput,
} from "@/features/jadwal/schemas"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"
import { WEEKDAYS } from "@/lib/constants"
import type { ChangeRequest, RoutineDetail } from "@/types/jadwal"

function useChangeForm({
  routine,
  audience,
  submitChange,
  onSent,
}: {
  routine: Pick<RoutineDetail, "id" | "weekday" | "startTime">
  audience: "wali" | "tutor"
  submitChange: (
    routineId: string,
    values: ScheduleChangeInput
  ) => Promise<ChangeRequest>
  onSent: (request: ChangeRequest) => void
}) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [attempted, setAttempted] = React.useState(false)
  const currentDay = WEEKDAYS[routine.weekday]

  const schema = React.useMemo(
    () =>
      withCurrentSchedule({ day: currentDay, startTime: routine.startTime }),
    [currentDay, routine.startTime]
  )
  const form = useForm<ScheduleChangeInput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      scope: "",
      day: "",
      startTime: routine.startTime,
      reason: "",
    },
  })
  const startTime = useWatch({ control: form.control, name: "startTime" })
  const reason = useWatch({ control: form.control, name: "reason" })

  const submit = useMutation({
    mutationFn: (values: ScheduleChangeInput) =>
      submitChange(routine.id, values),
    networkMode: "always",
    onSuccess: (request) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
      window.scrollTo({ top: 0 })
      onSent(request)
    },
    onError: (error) => {
      if (isOpenChangeRequestError(error)) {
        const details = isApiError(error) ? error.details : undefined
        const requestId =
          details && typeof details === "object" && "requestId" in details
            ? String(details.requestId)
            : null
        toast.error("Pengajuan sudah ada", {
          description:
            "Sesi ini masih punya pengajuan perubahan yang berjalan.",
          ...(requestId && {
            action: {
              label: "Lihat Pengajuan",
              onClick: () =>
                navigate(`/${audience}/jadwal/pengajuan/${requestId}`),
            },
          }),
        })
        void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
        return
      }
      toast.error("Pengajuan gagal dikirim", {
        description: `${getErrorMessage(error)} Data Anda tetap tersimpan di formulir.`,
      })
    },
  })

  const handleSubmit = () => {
    setAttempted(true)
    void form.handleSubmit(
      (values) => submit.mutate(values),
      () => window.scrollTo({ top: 0, behavior: "smooth" })
    )()
  }

  return {
    form,
    startTime,
    reason,
    submit,
    attempted,
    handleSubmit,
    currentDay,
  }
}

export { useChangeForm }
