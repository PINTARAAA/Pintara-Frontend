import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { z } from "zod"

import {
  DetailScreen,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  PhoneInput,
  toast,
} from "@/components"
import {
  isDuplicateEmail,
  tutorAccountQuery,
  updateTutorAccount,
  updateWaliAccount,
  waliAccountQuery,
} from "@/features/akun/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError } from "@/lib/api"
import { formatPhone, isValidPhone } from "@/lib/format"
import type { AccountContactInput } from "@/types/akun"

/*
 * Ubah kontak sendiri (temuan #48) · wali `/wali/akun/ubah`, tutor
 * `/tutor/akun/ubah`.
 *
 * Hanya WhatsApp dan email yang bisa diubah sendiri; nama dan username
 * tetap lewat Pengelola LBB (password lewat /ganti-password, temuan #36). Email dipakai untuk login, jadi BE
 * menolak email yang sudah dipakai akun lain (409 duplicate_field).
 */
const contactSchema = z.object({
  whatsapp: z
    .string()
    .trim()
    .min(1, "No. WhatsApp wajib diisi.")
    .refine(isValidPhone, "Format No. WhatsApp tidak valid. Contoh: 0812-3456-7890"),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid. Contoh: nama@email.com"),
})

type Role = "wali" | "tutor"

function UbahKontak({ role }: { role: Role }) {
  const wali = useQuery({ ...waliAccountQuery(), enabled: role === "wali" })
  const tutor = useQuery({ ...tutorAccountQuery(), enabled: role === "tutor" })
  const query = role === "wali" ? wali : tutor

  if (query.data) {
    return (
      <ContactForm
        role={role}
        initial={{
          whatsapp: formatPhone(query.data.whatsapp),
          email: query.data.email,
        }}
      />
    )
  }

  return (
    <DetailScreen title="Ubah Kontak" backLabel="Akun" desktopHeader="page">
      {query.isError ? (
        <DataState
          state="error"
          title="Akun gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState state="loading" loadingLabel="Memuat akun…" />
      )}
    </DetailScreen>
  )
}

function ContactForm({
  role,
  initial,
}: {
  role: Role
  initial: AccountContactInput
}) {
  const goBack = useGoBack(`/${role}/akun`)
  const queryClient = useQueryClient()
  const form = useForm<AccountContactInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: initial,
  })
  const { register, formState, setError } = form
  const { errors, isDirty } = formState

  const save = useMutation({
    mutationFn: (values: AccountContactInput): Promise<unknown> =>
      role === "wali" ? updateWaliAccount(values) : updateTutorAccount(values),
    networkMode: "always",
    onSuccess: (account) => {
      queryClient.setQueryData(["akun", role], account)
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] })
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
          if (field === "whatsapp" || field === "email") {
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

  return (
    <DetailScreen
      title="Ubah Kontak"
      backLabel="Akun"
      desktopHeader="page"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            className="hidden lg:inline-flex"
            onClick={() => goBack()}
          >
            Batal
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : "Simpan Perubahan"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        aria-label="Formulir ubah kontak"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="gap-ns-l flex flex-col lg:max-w-[30rem]"
      >
        <Field>
          <FieldLabel htmlFor="whatsapp" required>
            No. WhatsApp
          </FieldLabel>
          <PhoneInput
            id="whatsapp"
            aria-invalid={errors.whatsapp ? true : undefined}
            aria-describedby={
              errors.whatsapp ? "whatsapp-error" : "whatsapp-help"
            }
            {...register("whatsapp")}
          />
          {errors.whatsapp ? (
            <FieldError id="whatsapp-error">
              {errors.whatsapp.message}
            </FieldError>
          ) : (
            <FieldDescription id="whatsapp-help">
              Dipakai untuk pengingat dan notifikasi.
            </FieldDescription>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="email" required>
            Email
          </FieldLabel>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nama@email.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : "email-help"}
            {...register("email")}
          />
          {errors.email ? (
            <FieldError id="email-error">{errors.email.message}</FieldError>
          ) : (
            <FieldDescription id="email-help">
              Dipakai untuk masuk ke PINTARA. Username Anda tetap sama.
            </FieldDescription>
          )}
        </Field>
        <p className="text-caption text-grayscale-text-caption leading-normal">
          Perlu mengubah nama? Hubungi Pengelola LBB.
        </p>
      </form>
    </DetailScreen>
  )
}

export { UbahKontak }
