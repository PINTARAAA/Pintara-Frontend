import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { isDuplicateEmailError, saveTutor } from "@/features/data-master/api"
import {
  EMPTY_TUTOR,
  tutorSchema,
  type TutorFormInput,
} from "@/features/data-master/schemas"
import { showCredentialToast } from "@/features/manajemen-akun/lib"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { formatPhone } from "@/lib/format"
import type { Level, Tutor } from "@/types/data-master"

const toForm = (t: Tutor): TutorFormInput => ({
  name: t.name.replace(/^Kak\s+/, ""),
  phone: formatPhone(t.phone),
  email: t.email,
  education: t.education,
  subjectIds: t.subjectIds,
  levels: t.levels,
  days: t.days,
  from: t.from,
  until: t.until,
  address: t.address,
  lat: t.lat ?? undefined,
  lng: t.lng ?? undefined,
})

function useTutorForm(tutor?: Tutor) {
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const form = useForm<TutorFormInput>({
    resolver: zodResolver(tutorSchema),
    mode: "onTouched",
    defaultValues: tutor ? toForm(tutor) : EMPTY_TUTOR,
  })
  const { setError } = form

  const save = useMutation({
    mutationFn: (values: TutorFormInput) =>
      saveTutor({ ...values, levels: values.levels as Level[] }, tutor?.id),
    networkMode: "always",
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dataMaster.tutorAll,
      })
      if (tutor) toast.success("Profil tutor diperbarui")
      else
        showCredentialToast(
          "Tutor ditambahkan",
          saved.credentialDelivery,
          navigate
        )
      if (tutor) goBack()
      else navigate(`/pengelola/tutor/${saved.id}`, { replace: true })
    },
    onError: (error) => {
      if (isDuplicateEmailError(error)) {
        setError(
          "email",
          { message: "Email sudah dipakai akun lain. Gunakan email berbeda." },
          { shouldFocus: true }
        )
      } else {
        toast.error("Tutor gagal disimpan", {
          description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
        })
      }
    },
  })

  const submit = form.handleSubmit((values) => save.mutate(values))

  return { form, save, submit, goBack }
}

export { useTutorForm }
