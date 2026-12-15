import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate, useSearchParams } from "react-router"

import { toast } from "@/components"
import {
  duplicateFieldOf,
  linkableStudentsQuery,
  saveAccount,
} from "@/features/manajemen-akun/api"
import {
  ACCOUNT_ROLES,
  showCredentialToast,
} from "@/features/manajemen-akun/lib"
import {
  akunSchema,
  type AkunFormInput,
} from "@/features/manajemen-akun/schemas"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { formatPhone } from "@/lib/format"
import type { AccountDetail, AccountRole } from "@/types/manajemen-akun"

function useAccountForm(account?: AccountDetail) {
  const navigate = useNavigate()
  const goBack = useGoBack()
  const [params] = useSearchParams()
  const queryClient = useQueryClient()
  const roleParam = params.get("peran") as AccountRole | null

  const form = useForm<AkunFormInput>({
    resolver: zodResolver(akunSchema),
    mode: "onTouched",
    defaultValues: account
      ? {
          role: account.role,
          name: account.name,
          email: account.email,
          username: account.username,
          phone: formatPhone(account.phone),
          studentIds: account.studentIds,
        }
      : {
          role:
            roleParam && ACCOUNT_ROLES.includes(roleParam) ? roleParam : "wali",
          name: params.get("nama") ?? "",
          email: "",
          username: "",
          phone: params.get("wa") ? formatPhone(params.get("wa") ?? "") : "",
          studentIds: [],
        },
  })
  const { control, setError } = form
  const role = useWatch({ control, name: "role" })
  const students = useQuery({
    ...linkableStudentsQuery(),
    enabled: role === "wali",
  })

  const save = useMutation({
    mutationFn: (values: AkunFormInput) => saveAccount(values, account?.id),
    networkMode: "always",
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.manajemenAkun.all,
      })
      if (account) toast.success("Data akun diperbarui")
      else
        showCredentialToast("Akun dibuat", saved.credentialDelivery, navigate)
      if (account) goBack()
      else navigate(`/pengelola/akun/${saved.id}`, { replace: true })
    },
    onError: (error) => {
      const field = duplicateFieldOf(error)
      if (field) {
        setError(
          field,
          {
            message: `${field === "email" ? "Email" : "Username"} sudah dipakai akun lain.`,
          },
          { shouldFocus: true }
        )
      } else {
        toast.error("Akun gagal disimpan", {
          description: `${getErrorMessage(error)} Isian Anda tetap tersimpan.`,
        })
      }
    },
  })

  const submit = form.handleSubmit((values) => save.mutate(values))

  return { form, role, students, save, submit, goBack }
}

export { useAccountForm }
