import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  isAlreadyProcessedError,
  sessionQuery,
  submitObjection,
} from "@/features/absensi/api"
import {
  objectionSchema,
  type ObjectionInput,
} from "@/features/absensi/schemas"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useObjectionForm(sessionId: string) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const form = useForm<ObjectionInput>({
    resolver: zodResolver(objectionSchema),
    mode: "onTouched",
    defaultValues: { reason: "" },
  })
  const reason = useWatch({ control: form.control, name: "reason" })

  const submit = useMutation({
    mutationFn: (values: ObjectionInput) =>
      submitObjection(sessionId, values.reason),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionQuery(sessionId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.absensi.list })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success("Keberatan terkirim", {
        description: "Pengelola LBB akan meninjau dan mengabari Anda.",
      })
      navigate(`/wali/absensi/${sessionId}`, { replace: true })
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Presensi sudah diproses", {
          description:
            "Keberatan tidak bisa diajukan lagi. Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({ queryKey: queryKeys.absensi.all })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard.all,
        })
        navigate(`/wali/absensi/${sessionId}`, { replace: true })
        return
      }
      toast.error("Keberatan gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Data Anda tetap tersimpan di formulir.`,
      })
    },
  })

  const onSubmit = form.handleSubmit((values) => submit.mutate(values))

  return { form, reason, submit, onSubmit }
}

export { useObjectionForm }
