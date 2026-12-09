import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  presensiConflictMessage,
  submitCorrection,
  tutorSessionQuery,
} from "@/features/presensi/api"
import {
  correctionChanges,
  correctionDefaults,
  type CorrectionValues,
} from "@/features/presensi/lib"
import {
  validateAttendanceSession,
  type AttendanceSessionErrors,
} from "@/features/presensi/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"
import type {
  AttendanceRecord,
  CorrectionChanges,
  TutorSession,
} from "@/types/presensi"

export type CorrectionErrors = AttendanceSessionErrors & {
  reason?: string
  changes?: string
}

type Field = Exclude<keyof CorrectionValues, "held"> | "reason"

/**
 * Error yang dihapus saat field diubah. Mengubah data presensi juga
 * menghapus peringatan "belum ada perubahan"; alasan koreksi tidak.
 */
const ERROR_OF: Record<Exclude<Field, "reason">, keyof CorrectionErrors> = {
  start: "time",
  end: "time",
  topic: "topic",
  notes: "changes",
  cancelReason: "cancelReason",
}

function useCorrectionForm(session: TutorSession, record: AttendanceRecord) {
  const goBack = useGoBack(`/tutor/presensi/status/${session.id}`)
  const queryClient = useQueryClient()
  const [values, setValues] = React.useState<CorrectionValues>(() =>
    correctionDefaults(record)
  )
  const [reason, setReason] = React.useState("")
  const [errors, setErrors] = React.useState<CorrectionErrors>({})

  const clear = (key: keyof CorrectionErrors) =>
    setErrors((prev) => {
      if (!prev[key] && !prev.changes) return prev
      const next = { ...prev }
      delete next[key]
      delete next.changes
      return next
    })

  const setField = (field: Field, value: string) => {
    if (field === "reason") {
      setReason(value)
      setErrors((prev) => {
        const next = { ...prev }
        delete next.reason
        return next
      })
      return
    }
    setValues((prev) => ({ ...prev, [field]: value }))
    clear(ERROR_OF[field])
  }

  const setHeld = (held: CorrectionValues["held"]) => {
    setValues((prev) => ({ ...prev, held }))
    setErrors({})
  }

  const validate = (diff: CorrectionChanges): CorrectionErrors => {
    const next: CorrectionErrors = validateAttendanceSession(values)
    if (!reason.trim()) {
      next.reason = "Tuliskan alasan koreksi untuk Pengelola LBB."
    }
    if (Object.keys(diff).length === 0) {
      next.changes =
        "Belum ada data yang diubah. Ubah isian yang keliru terlebih dahulu."
    }
    return next
  }

  const mutation = useMutation({
    mutationFn: (diff: CorrectionChanges) =>
      submitCorrection(session.id, { changes: diff, reason }),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorSessionQuery(session.id).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
      toast.success("Pengajuan koreksi terkirim", {
        description:
          "Pengelola LBB akan meninjau dan memberi kabar lewat notifikasi.",
      })
      goBack()
    },
    onError: (error) => {
      const conflict = presensiConflictMessage(error)
      if (conflict) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.presensi.session(session.id),
        })
        toast.warning("Koreksi tidak bisa diajukan", { description: conflict })
        return
      }
      if (isApiError(error) && error.fieldErrors.changes) {
        setErrors({ changes: error.fieldErrors.changes })
        return
      }
      toast.error("Pengajuan koreksi gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = () => {
    const diff = correctionChanges(record, values)
    const next = validate(diff)
    setErrors(next)
    if (Object.keys(next).length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    mutation.mutate(diff)
  }

  return {
    values,
    reason,
    errors,
    setField,
    setHeld,
    submit,
    cancel: goBack,
    isSubmitting: mutation.isPending,
  }
}

export { useCorrectionForm }
