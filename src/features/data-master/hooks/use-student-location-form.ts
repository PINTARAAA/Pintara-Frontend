import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { toast } from "@/components"
import { updateStudentLocation } from "@/features/data-master/api"
import {
  studentLocationSchema,
  type StudentLocationInput,
} from "@/features/data-master/schemas"
import { useGoBack } from "@/hooks"
import { applyFieldErrors, getErrorMessage, queryKeys } from "@/lib/api"
import type { Student } from "@/types/data-master"

function useStudentLocationForm(student: Student) {
  const goBack = useGoBack(`/pengelola/siswa/${student.id}`)
  const queryClient = useQueryClient()
  const form = useForm<StudentLocationInput>({
    resolver: zodResolver(studentLocationSchema),
    mode: "onTouched",
    defaultValues: {
      address: student.address,
      lat: student.lat ?? undefined,
      lng: student.lng ?? undefined,
    },
  })

  const save = useMutation({
    mutationFn: (values: StudentLocationInput) =>
      updateStudentLocation(student.id, values),
    networkMode: "always",
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.dataMaster.student(student.id), saved)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dataMaster.studentAll,
      })
      toast.success("Alamat siswa diperbarui", {
        description: "Dipakai untuk pencocokan tutor berikutnya.",
      })
      goBack()
    },
    onError: (error) => {
      if (applyFieldErrors(error, form.setError, ["address", "lat", "lng"])) {
        return
      }
      toast.error("Alamat gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit((values) => save.mutate(values))

  return { form, save, submit, goBack }
}

export { useStudentLocationForm }
