import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"

import { toast } from "@/components"
import {
  attendanceErrorCode,
  submitAttendance,
  tutorSessionQuery,
} from "@/features/presensi/api"
import {
  validateAttendanceSession,
  type AttendanceSessionErrors,
} from "@/features/presensi/schemas"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { AttendanceInput, TutorSession } from "@/types/presensi"

import { useDocumentationUpload } from "./use-documentation-upload"

export type AttendanceErrors = AttendanceSessionErrors & { file?: string }

type Values = {
  held: "ya" | "tidak"
  start: string
  end: string
  topic: string
  notes: string
  cancelReason: string
}

type TextField = Exclude<keyof Values, "held">

/** Field yang error-nya hilang begitu field itu diubah. */
const ERROR_OF: Record<TextField, keyof AttendanceErrors | null> = {
  start: "time",
  end: "time",
  topic: "topic",
  notes: null,
  cancelReason: "cancelReason",
}

function useAttendanceForm(
  session: TutorSession,
  onSaved: (session: TutorSession) => void
) {
  const queryClient = useQueryClient()
  const [values, setValues] = React.useState<Values>(() => ({
    held: "ya",
    start: format(session.start, "HH.mm"),
    end: format(session.end, "HH.mm"),
    topic: "",
    notes: "",
    cancelReason: "",
  }))
  const [errors, setErrors] = React.useState<AttendanceErrors>({})
  const [attempted, setAttempted] = React.useState(false)

  const clearError = (key: keyof AttendanceErrors) =>
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })

  const upload = useDocumentationUpload({
    onError: (message) => setErrors((prev) => ({ ...prev, file: message })),
    onClear: () => clearError("file"),
  })

  const setField = (field: TextField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    const errorKey = ERROR_OF[field]
    if (errorKey) clearError(errorKey)
  }

  const setHeld = (held: Values["held"]) => {
    setValues((prev) => ({ ...prev, held }))
    setErrors({})
  }

  const validate = (): AttendanceErrors => {
    const next: AttendanceErrors = validateAttendanceSession(values)
    if (values.held === "ya") {
      const file = upload.validationError()
      if (file) next.file = file
    }
    return next
  }

  const mutation = useMutation({
    mutationFn: (input: AttendanceInput) => submitAttendance(session.id, input),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorSessionQuery(session.id).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.list })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.tutor,
      })
      window.scrollTo({ top: 0 })
      onSaved(updated)
    },
    onError: (error) => {
      const code = attendanceErrorCode(error)
      if (code === "already_filled") {
        void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
        toast.warning("Presensi sesi ini sudah diisi", {
          description: "Data terbaru sedang dimuat.",
        })
        return
      }
      if (code === "not_started") {
        toast.warning("Sesi belum dimulai", {
          description: "Presensi bisa diisi setelah jam mulai sesi.",
        })
        return
      }
      toast.error("Presensi gagal disimpan", {
        description: `${getErrorMessage(error)} Isian Anda tetap tersimpan di formulir.`,
      })
    },
  })

  const submit = () => {
    setAttempted(true)
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    mutation.mutate(
      values.held === "ya"
        ? {
            held: true,
            actualStart: values.start,
            actualEnd: values.end,
            topic: values.topic,
            notes: values.notes,
            attachment: upload.attachment,
          }
        : { held: false, cancelReason: values.cancelReason }
    )
  }

  return {
    values,
    errors,
    errorCount: Object.keys(errors).length,
    attempted,
    upload,
    setField,
    setHeld,
    submit,
    isSubmitting: mutation.isPending,
  }
}

export type AttendanceFormState = ReturnType<typeof useAttendanceForm>

export { useAttendanceForm }
