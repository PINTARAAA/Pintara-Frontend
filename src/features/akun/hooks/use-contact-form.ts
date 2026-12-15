import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { toast } from "@/components"
import {
  isDuplicateEmail,
  updateTutorAccount,
  updateWaliAccount,
} from "@/features/akun/api"
import { contactSchema } from "@/features/akun/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"
import type { AccountContactInput } from "@/types/akun"

type ContactRole = "wali" | "tutor"

function useContactForm(role: ContactRole, initial: AccountContactInput) {
  const goBack = useGoBack(`/${role}/akun`)
  const queryClient = useQueryClient()
  const form = useForm<AccountContactInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: initial,
  })
  const { setError } = form
  const { isDirty } = form.formState

  const save = useMutation({
    mutationFn: (values: AccountContactInput): Promise<unknown> =>
      role === "wali" ? updateWaliAccount(values) : updateTutorAccount(values),
    networkMode: "always",
    onSuccess: (account) => {
      queryClient.setQueryData(["akun", role], account)
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
      toast.success("Kontak diperbarui")
      goBack()
    },
    onError: (error) => {
      if (isDuplicateEmail(error)) {
        setError(
          "email",
          { message: "Email sudah dipakai akun lain. Gunakan email berbeda." },
          { shouldFocus: true }
        )
        return
      }
      if (isApiError(error) && error.hasFieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (
            field === "whatsapp" ||
            field === "email" ||
            field === "address"
          ) {
            setError(field, { message })
          }
        }
        return
      }
      toast.error("Kontak gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit((values) => {
    if (!isDirty) {
      goBack()
      return
    }
    save.mutate(values)
  })

  return { form, save, submit, goBack }
}

export { useContactForm }
export type { ContactRole }
