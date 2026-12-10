import * as React from "react"

import { useChooseAnotherTutor } from "./use-choose-another-tutor"
import { useSendOffer } from "./use-send-offer"
import { useGoBack } from "@/hooks"
import type { OfferDraft } from "@/types/penawaran"

function useOfferForm(draft: OfferDraft) {
  const goBack = useGoBack()
  const [message, setMessage] = React.useState("")
  const [unavailable, setUnavailable] = React.useState<string | null>(null)

  const send = useSendOffer({
    registrationId: draft.registrationId,
    message,
    onUnavailable: () => setUnavailable(draft.takenSlot ?? draft.schedule),
  })

  const pickAnother = useChooseAnotherTutor(draft.registrationId)

  return { goBack, message, setMessage, unavailable, send, pickAnother }
}

export { useOfferForm }
