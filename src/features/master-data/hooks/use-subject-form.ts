import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { toast } from "@/components"
import { createSubject, updateSubject } from "@/features/master-data/api"
import {
  EMPTY_SUBJECT,
  subjectSchema,
  type SubjectFormInput,
} from "@/features/master-data/schemas"
import { useGoBack } from "@/hooks"
import {
  applyFieldErrors,
  getErrorMessage,
  isApiError,
  queryKeys,
} from "@/lib/api"
import type { Subject } from "@/types/master-data"

const FORM_FIELDS = Object.keys(EMPTY_SUBJECT) as (keyof SubjectFormInput)[]

const toForm = (subject: Subject): SubjectFormInput => ({
  name: subject.name,
  levels: subject.levels,
  isActive: subject.isActive,
})

function useSubjectForm(subject?: Subject) {
  const goBack = useGoBack("/pengelola/mapel")
  const queryClient = useQueryClient()
  const form = useForm<SubjectFormInput>({
    resolver: zodResolver(subjectSchema),
    mode: "onTouched",
    defaultValues: subject ? toForm(subject) : EMPTY_SUBJECT,
  })

  const save = useMutation({
    mutationFn: (values: SubjectFormInput) => {
      const body = { ...values, name: values.name.trim() }
      return subject ? updateSubject(subject.id, body) : createSubject(body)
    },
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.masterData.all,
      })
      toast.success(
        subject ? "Mata pelajaran diperbarui" : "Mata pelajaran ditambahkan",
        {
          description:
            "Berlaku untuk pendaftaran dan data tutor berikutnya. Data yang sudah ada tidak berubah.",
        }
      )
      goBack()
    },
    onError: (error) => {
      if (isApiError(error) && error.serverCode === "duplicate_subject") {
        form.setError("name", {
          type: "server",
          message: "Nama mata pelajaran sudah dipakai.",
        })
        return
      }
      if (applyFieldErrors(error, form.setError, FORM_FIELDS)) return
      toast.error("Mata pelajaran gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit((values) => save.mutate(values))

  return { form, save, submit, goBack }
}

export { useSubjectForm }
