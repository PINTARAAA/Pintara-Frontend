import * as React from "react"

import { useConfirmHonor } from "./use-confirm-honor"

function useHonorReport(monthParam: string) {
  const [reporting, setReporting] = React.useState(false)
  const [note, setNote] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const confirm = useConfirmHonor({
    monthParam,
    note,
    onConfirmed: () => {
      setReporting(false)
      setNote("")
    },
    onNoteError: setError,
  })

  const startReporting = () => setReporting(true)

  const cancelReporting = () => {
    setReporting(false)
    setError(null)
  }

  const changeNote = (value: string) => {
    setNote(value)
    setError(null)
  }

  const submitReport = () => {
    if (!note.trim()) {
      setError("Jelaskan selisih atau alasan honor belum diterima.")
      return
    }
    confirm.mutate(false)
  }

  return {
    reporting,
    note,
    error,
    confirm,
    startReporting,
    cancelReporting,
    changeNote,
    submitReport,
  }
}

export { useHonorReport }
