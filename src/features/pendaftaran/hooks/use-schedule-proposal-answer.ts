import * as React from "react"

import { useAnswerScheduleProposal } from "./use-answer-schedule-proposal"

function useScheduleProposalAnswer(registrationId: string, queryId?: string) {
  const [declining, setDeclining] = React.useState(false)
  const [note, setNote] = React.useState("")

  const answer = useAnswerScheduleProposal({
    registrationId,
    queryId,
    note,
    onAnswered: () => setDeclining(false),
  })

  return {
    declining,
    note,
    setNote,
    answer,
    startDeclining: () => setDeclining(true),
    cancelDeclining: () => setDeclining(false),
  }
}

export { useScheduleProposalAnswer }
