import * as React from "react"
import { format } from "date-fns"

import { tutorShortName } from "@/features/presensi/api"
import type { TutorSession } from "@/types/presensi"

import { useReviewObjection } from "./use-review-objection"

function useObjectionReviewForm(session: TutorSession, backTo: string) {
  const record = session.record!
  const tutorStart = record.actualStart ?? format(session.start, "HH.mm")
  const tutorEnd = record.actualEnd ?? format(session.end, "HH.mm")

  const [start, setStart] = React.useState<string | null>(tutorStart)
  const [end, setEnd] = React.useState<string | null>(tutorEnd)
  const [note, setNote] = React.useState("")
  const [errors, setErrors] = React.useState<{ time?: string; note?: string }>(
    {}
  )
  const changed = start !== tutorStart || end !== tutorEnd
  const tutor = tutorShortName(session)

  const save = useReviewObjection({
    sessionId: session.id,
    start,
    end,
    note,
    backTo,
  })

  const submit = (corrected: boolean) => {
    const next: typeof errors = {}
    if (!note.trim()) next.note = "Catatan koreksi wajib diisi."
    if (corrected) {
      if (!start || !end) next.time = "Lengkapi jam mulai dan selesai."
      else if (end <= start) next.time = "Jam selesai harus setelah jam mulai."
      else if (!changed)
        next.time =
          "Ubah waktunya, atau pilih Sesuai Tutor bila data tutor benar."
    }
    setErrors(next)
    if (Object.keys(next).length === 0) save.mutate(corrected)
  }

  const changeStart = (value: string | null) => {
    setStart(value)
    setErrors((e) => ({ ...e, time: undefined }))
  }

  const changeEnd = (value: string | null) => {
    setEnd(value)
    setErrors((e) => ({ ...e, time: undefined }))
  }

  const changeNote = (value: string) => {
    setNote(value)
    setErrors((er) => ({ ...er, note: undefined }))
  }

  return {
    start,
    end,
    note,
    errors,
    tutor,
    tutorStart,
    tutorEnd,
    save,
    submit,
    changeStart,
    changeEnd,
    changeNote,
  }
}

export { useObjectionReviewForm }
