import * as React from "react"

import { useSubmitClarification } from "./use-submit-clarification"

function useClarificationForm(sessionId: string) {
  const [message, setMessage] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const send = useSubmitClarification(sessionId, message)

  const changeMessage = (value: string) => {
    setMessage(value)
    setError(null)
  }

  const submit = () => {
    if (!message.trim()) {
      setError("Tuliskan klarifikasi Anda.")
      return
    }
    send.mutate()
  }

  return { message, error, send, changeMessage, submit }
}

export { useClarificationForm }
