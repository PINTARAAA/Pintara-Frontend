import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { toast } from "@/components"
import { scheduleConflictsOf, updateAvailability } from "@/features/akun/api"
import { availabilitySchema } from "@/features/akun/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError } from "@/lib/api"
import type {
  ScheduleConflict,
  TutorAvailability,
  TutorAvailabilityInput,
} from "@/types/akun"

function useAvailabilityForm(initial: TutorAvailability) {
  const goBack = useGoBack("/tutor/akun")
  const queryClient = useQueryClient()
  const [conflicts, setConflicts] = React.useState<ScheduleConflict[] | null>(
    null
  )
  const form = useForm<TutorAvailabilityInput>({
    resolver: zodResolver(availabilitySchema),
    mode: "onTouched",
    defaultValues: initial,
  })
  const { setError } = form
  const { isDirty } = form.formState

  const save = useMutation({
    mutationFn: updateAvailability,
    networkMode: "always",
    onSuccess: (account) => {
      queryClient.setQueryData(["akun", "tutor"], account)
      toast.success("Ketersediaan diperbarui", {
        description: "Pengelola LBB mendapat pemberitahuan perubahan ini.",
      })
      goBack()
    },
    onError: (error) => {
      const schedules = scheduleConflictsOf(error)
      if (schedules) {
        setConflicts(schedules)
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      if (isApiError(error) && error.hasFieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (field in initial) {
            setError(field as keyof TutorAvailabilityInput, { message })
          }
        }
        return
      }
      toast.error("Ketersediaan gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit((values) => {
    if (!isDirty) {
      goBack()
      return
    }
    setConflicts(null)
    save.mutate(values)
  })

  return { form, save, submit, conflicts, goBack }
}

export { useAvailabilityForm }
