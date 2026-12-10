import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { forgotPassword } from "@/features/auth/api"
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/features/auth/schemas"
import { getErrorMessage } from "@/lib/api"

function useForgotPasswordForm() {
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setFailure(null)
    try {
      await forgotPassword(values.identifier)
      setSentTo(values.identifier.trim())
    } catch (error) {
      setFailure(getErrorMessage(error))
    }
  })

  const sendAgain = () => {
    setSentTo(null)
    form.reset({ identifier: sentTo ?? "" })
  }

  return { form, sentTo, failure, onSubmit, sendAgain }
}

export { useForgotPasswordForm }
