import * as React from "react"

import type { Consultation } from "@/types/konsultasi"

import { useSaveConsultationNote } from "./use-save-consultation-note"

function useNoteForm(consultation: Consultation) {
  const saved = consultation.note ?? ""
  const [note, setNote] = React.useState(saved)
  const [synced, setSynced] = React.useState(saved)
  if (saved !== synced) {
    setSynced(saved)
    setNote(saved)
  }

  const save = useSaveConsultationNote(consultation.id, note)

  return { saved, note, setNote, save }
}

export { useNoteForm }
