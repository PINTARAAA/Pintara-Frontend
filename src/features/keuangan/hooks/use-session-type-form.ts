import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { toast } from "@/components"
import { createSessionType, updateSessionType } from "@/features/master-data"
import {
  EMPTY_SESSION_TYPE,
  sessionTypeSchema,
  type SessionTypeFormInput,
} from "@/features/keuangan/schemas"
import { useGoBack } from "@/hooks"
import {
  applyFieldErrors,
  getErrorMessage,
  isApiError,
  queryKeys,
} from "@/lib/api"
import type { SessionType } from "@/types/master-data"

const FORM_FIELDS = Object.keys(
  EMPTY_SESSION_TYPE
) as (keyof SessionTypeFormInput)[]

const toForm = (type: SessionType): SessionTypeFormInput => ({
  name: type.name,
  durationMinutes: type.durationMinutes,
  pricePerSession: type.pricePerSession,
  tutorHonorPerSession: type.tutorHonorPerSession,
  isActive: type.isActive,
})

function useSessionTypeForm(sessionType?: SessionType) {
  const goBack = useGoBack("/pengelola/laporan-keuangan/jenis-sesi")
  const queryClient = useQueryClient()
  const form = useForm<SessionTypeFormInput>({
    resolver: zodResolver(sessionTypeSchema),
    mode: "onTouched",
    defaultValues: sessionType ? toForm(sessionType) : EMPTY_SESSION_TYPE,
  })

  const save = useMutation({
    mutationFn: (values: SessionTypeFormInput) => {
      const body = { ...values, name: values.name.trim() }
      return sessionType
        ? updateSessionType(sessionType.id, body)
        : createSessionType(body)
    },
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.masterData.all,
      })
      toast.success(
        sessionType ? "Jenis sesi diperbarui" : "Jenis sesi ditambahkan",
        {
          description:
            "Berlaku untuk pendaftaran dan jadwal baru. Data yang sudah ada tidak berubah.",
        }
      )
      goBack()
    },
    onError: (error) => {
      if (isApiError(error) && error.serverCode === "duplicate_session_type") {
        form.setError("name", {
          type: "server",
          message: "Nama jenis sesi sudah dipakai.",
        })
        return
      }
      if (applyFieldErrors(error, form.setError, FORM_FIELDS)) return
      toast.error("Jenis sesi gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit((values) => save.mutate(values))

  return { form, save, submit, goBack }
}

export { useSessionTypeForm }
