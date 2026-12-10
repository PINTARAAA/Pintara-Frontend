import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { toast } from "@/components"
import {
  alreadyRegisteredIdOf,
  pendaftaranDefaultsQuery,
  submitPendaftaran,
} from "@/features/pendaftaran/api"
import {
  EMPTY_PENDAFTARAN,
  pendaftaranSchema,
  STEP_FIELDS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"
import { useGoBack } from "@/hooks"
import {
  applyFieldErrors,
  getErrorMessage,
  isApiError,
  queryKeys,
} from "@/lib/api"
import type { PendaftaranResult } from "@/types/pendaftaran"

const FORM_FIELDS = Object.keys(EMPTY_PENDAFTARAN) as (keyof PendaftaranInput)[]

function usePendaftaranForm() {
  const goBack = useGoBack()
  const [step, setStep] = React.useState(0)
  const [attempted, setAttempted] = React.useState<Set<number>>(new Set())
  const [existingId, setExistingId] = React.useState<string | null>(null)
  const alreadyRegistered = existingId != null
  const [result, setResult] = React.useState<PendaftaranResult | null>(null)

  const queryClient = useQueryClient()
  const defaults = useQuery(pendaftaranDefaultsQuery())

  const form = useForm<PendaftaranInput>({
    resolver: zodResolver(pendaftaranSchema),
    mode: "onTouched",
    defaultValues: EMPTY_PENDAFTARAN,
    values: defaults.data
      ? { ...EMPTY_PENDAFTARAN, ...defaults.data }
      : undefined,
    resetOptions: { keepDirtyValues: true },
  })

  const goTo = (next: number) => {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  const submit = useMutation({
    mutationFn: submitPendaftaran,
    networkMode: "always",
    onSuccess: (data) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.pendaftaran.statusAll,
      })
      setResult(data)
      window.scrollTo({ top: 0 })
    },
    onError: (error) => {
      const existing = alreadyRegisteredIdOf(error)
      if (existing != null) {
        setExistingId(existing)
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      if (
        isApiError(error) &&
        applyFieldErrors(error, form.setError, FORM_FIELDS)
      ) {
        const target = STEP_FIELDS.findIndex((fields) =>
          fields.some((name) => name in error.fieldErrors)
        )
        setAttempted((prev) => {
          const next = new Set(prev)
          next.delete(target)
          return next
        })
        goTo(target)
        toast.error("Pendaftaran belum dapat dikirim", {
          description: "Periksa kembali data yang ditandai merah.",
        })
        return
      }
      toast.error("Pendaftaran gagal dikirim", {
        description: `${getErrorMessage(error)} Data Anda tetap tersimpan di formulir.`,
      })
    },
  })

  const handleNext = async () => {
    setAttempted((prev) => new Set(prev).add(step))
    const valid = await form.trigger([...STEP_FIELDS[step]], {
      shouldFocus: true,
    })
    if (valid) goTo(step + 1)
  }

  const handleBack = () => {
    if (step === 0) goBack()
    else {
      setExistingId(null)
      goTo(step - 1)
    }
  }

  const handleSubmit = form.handleSubmit((values) => {
    setExistingId(null)
    submit.mutate(values)
  })

  return {
    form,
    step,
    attempted,
    existingId,
    alreadyRegistered,
    result,
    submit,
    handleNext,
    handleBack,
    handleSubmit,
  }
}

export { usePendaftaranForm }
