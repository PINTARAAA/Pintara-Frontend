import { useQuery } from "@tanstack/react-query"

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
} from "@/components"
import { tutorAccountQuery, waliAccountQuery } from "@/features/akun/api"
import { useContactForm, type ContactRole } from "@/features/akun/hooks"
import { formatPhone } from "@/lib/format"
import type { AccountContactInput } from "@/types/akun"

function UbahKontak({ role }: { role: ContactRole }) {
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
  role: ContactRole
  initial: AccountContactInput
}) {
  const { form, save, submit, goBack } = useContactForm(role, initial)
  const { register, formState } = form
  const { errors } = formState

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
        className="flex flex-col gap-ns-l lg:max-w-[30rem]"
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
        <p className="text-caption leading-normal text-grayscale-text-caption">
          Perlu mengubah nama? Hubungi Pengelola LBB.
        </p>
      </form>
    </DetailScreen>
  )
}

const UbahKontakWali = () => <UbahKontak role="wali" />
const UbahKontakTutor = () => <UbahKontak role="tutor" />

export { UbahKontak, UbahKontakTutor, UbahKontakWali }
