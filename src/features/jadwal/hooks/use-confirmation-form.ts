import * as React from "react"

import type { changeRequestQuery } from "@/features/jadwal/api"
import type { ChangeConfirmationInput, ChangeRequest } from "@/types/jadwal"

import { useConfirmChangeRequest } from "./use-confirm-change-request"

function useConfirmationForm(
  request: ChangeRequest,
  config: {
    query: typeof changeRequestQuery
    confirm: (
      id: string,
      input: ChangeConfirmationInput
    ) => Promise<ChangeRequest>
  },
  noteMax: number
) {
  const noteRef = React.useRef<HTMLTextAreaElement>(null)
  const [note, setNote] = React.useState("")
  const [noteMissing, setNoteMissing] = React.useState(false)
  const initiator = request.initiatedByRole
  const queryKey = config.query(request.id).queryKey
  const counter = `${note.length}/${noteMax}`

  const confirm = useConfirmChangeRequest({
    request,
    queryKey,
    confirm: (approved) =>
      config.confirm(request.id, { approved, note: note.trim() }),
  })

  const reject = () => {
    if (!note.trim()) {
      setNoteMissing(true)
      noteRef.current?.focus()
      return
    }
    confirm.mutate(false)
  }

  const changeNote = (value: string) => {
    setNote(value)
    if (value.trim()) setNoteMissing(false)
  }

  return {
    noteRef,
    note,
    noteMissing,
    initiator,
    counter,
    confirm,
    reject,
    changeNote,
  }
}

export { useConfirmationForm }
