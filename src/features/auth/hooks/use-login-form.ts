import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { login, LoginError } from "@/features/auth/api"
import { loginSchema, type LoginInput } from "@/features/auth/schemas"
import type { AuthUser, LoginErrorCode, LoginNotice } from "@/types/auth"

function useLoginForm({
  notice,
  onSuccess,
}: {
  notice?: LoginNotice
  onSuccess: (user: AuthUser) => void
}) {
  const [banner, setBanner] = React.useState<
    LoginErrorCode | LoginNotice | null
  >(notice ?? null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setFailure(null)
    try {
      const user = await login(values)
      onSuccess(user)
    } catch (error) {
      if (error instanceof LoginError) {
        setBanner(error.code)
      } else {
        setBanner(null)
        setFailure(
          error instanceof Error ? error.message : "Terjadi kendala. Coba lagi."
        )
      }
    }
  })

  return { form, banner, failure, onSubmit }
}

export { useLoginForm }
