import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  isAlreadyProcessedError,
  registrationQuery,
  updateRegistration,
} from "@/features/verifikasi/api"
import {
  registrationEditSchema,
  type RegistrationEditInput,
} from "@/features/verifikasi/schemas"
import { useGoBack } from "@/hooks"
import {
  applyFieldErrors,
  getErrorMessage,
  isApiError,
  queryKeys,
} from "@/lib/api"
import { formatPhone } from "@/lib/format"
import type { PengelolaRegistration } from "@/types/verifikasi"

const FORM_FIELDS = Object.keys(
  registrationEditSchema.shape
) as (keyof RegistrationEditInput)[]

const toForm = (r: PengelolaRegistration): RegistrationEditInput => ({
  parentName: r.parent.name,
  parentSalutation: r.parent.salutation === "Bapak" ? "Bapak" : "Ibu",
  parentPhone: formatPhone(r.parent.whatsapp),
  studentName: r.student.name,
  grade: `${r.student.grade} ${r.student.level}`,
  school: r.student.school,
  address: r.student.address,
  lat: r.student.lat ?? undefined,
  lng: r.student.lng ?? undefined,
  subjectIds: r.needs.subjectIds,
  sessionTypeId: r.needs.sessionType.id,
  frequency: String(r.needs.perWeek),
  notes: r.needs.notes ?? "",
  days: r.needs.days,
  startTime: r.needs.startTime,
})

function useRegistrationEditForm(registration: PengelolaRegistration) {
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const detailKey = registrationQuery(registration.id).queryKey
  const toDetail = () =>
    navigate(`/pengelola/pendaftaran/${registration.id}`, { replace: true })

  const form = useForm<RegistrationEditInput>({
    resolver: zodResolver(registrationEditSchema),
    mode: "onTouched",
    defaultValues: toForm(registration),
  })

  const save = useMutation({
    mutationFn: (values: RegistrationEditInput) =>
      updateRegistration(registration.id, values),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey, updated)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.verifikasi.listAll,
      })
      toast.success("Data pendaftaran diperbarui")
      toDetail()
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Pendaftaran sudah diproses", {
          description:
            "Data tidak bisa diubah lagi. Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.verifikasi.all,
        })
        toDetail()
        return
      }
      if (
        isApiError(error) &&
        applyFieldErrors(error, form.setError, FORM_FIELDS)
      ) {
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      toast.error("Perubahan gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit(
    (values) => save.mutate(values),
    () => window.scrollTo({ top: 0, behavior: "smooth" })
  )

  return { form, save, submit, goBack }
}

export { useRegistrationEditForm }
