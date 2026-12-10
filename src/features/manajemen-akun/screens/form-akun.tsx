import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  RadioGroup,
  RadioGroupItem,
  OptionSelect,
  PhoneInput,
} from "@/components"
import {
  accountQuery,
  isNotFoundError,
  ROLE_LABEL,
  usernameOf,
} from "@/features/manajemen-akun/api"
import { useAccountForm } from "@/features/manajemen-akun/hooks"
import { ACCOUNT_ROLES } from "@/features/manajemen-akun/lib"
import type { AccountDetail, AccountRole } from "@/types/manajemen-akun"
import { getErrorMessage } from "@/lib/api"
import { cn } from "@/lib/styles"

function FormAkun() {
  const { accountId } = useParams()
  const navigate = useNavigate()
  const query = useQuery({
    ...accountQuery(accountId ?? ""),
    enabled: !!accountId,
  })

  if (!accountId) return <AkunForm />
  if (query.data) return <AkunForm account={query.data} />

  return (
    <DetailScreen
      title="Ubah Data Akun"
      backLabel="Detail Akun"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat akun…" />
      ) : isNotFoundError(query.error) ? (
        <DataState
          state="empty"
          title="Akun tidak ditemukan"
          description="Akun ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Manajemen Akun",
            onClick: () => navigate("/pengelola/akun", { replace: true }),
          }}
        />
      ) : (
        <DataState
          state="error"
          title="Akun gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      )}
    </DetailScreen>
  )
}

function AkunForm({ account }: { account?: AccountDetail }) {
  const navigate = useNavigate()
  const { form, role, students, save, submit, goBack } = useAccountForm(account)
  const { register, control, formState, getValues, setValue } = form
  const { errors } = formState
  const nameField = register("name")

  return (
    <DetailScreen
      title={account ? "Ubah Data Akun" : "Tambah Akun"}
      backLabel={account ? "Detail Akun" : "Manajemen Akun"}
      desktopHeader="page"
      desktopWidth="wide"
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
            {save.isPending
              ? "Menyimpan…"
              : account
                ? "Simpan Perubahan"
                : "Buat Akun"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        aria-label={account ? "Formulir ubah akun" : "Formulir tambah akun"}
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-2xl lg:grid lg:grid-flow-row-dense lg:grid-cols-2 lg:items-start lg:gap-x-12"
      >
        <fieldset className="flex flex-col gap-ns-m lg:col-start-1">
          <legend className="mb-ns-m text-body leading-normal font-bold text-grayscale-text-title">
            Peran <span aria-hidden="true">*</span>
          </legend>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={(v) => field.onChange(v as AccountRole)}
                disabled={!!account}
                className="gap-0 *:min-h-12"
              >
                {ACCOUNT_ROLES.map((r, i) => (
                  <RadioGroupItem
                    key={r}
                    value={r}
                    label={ROLE_LABEL[r]}
                    ref={i === 0 ? field.ref : undefined}
                  />
                ))}
              </RadioGroup>
            )}
          />
          {account && (
            <FieldDescription>
              Peran tidak bisa diganti. Buat akun baru untuk peran lain.
            </FieldDescription>
          )}
        </fieldset>

        {role === "tutor" && !account && (
          <AlertBanner
            className="lg:col-start-1"
            status="info"
            title="Tutor baru sebaiknya ditambahkan dari Data Tutor"
            description="Di sana profil mengajar dan tarif honor ikut diisi, lalu akun login dibuat otomatis."
            action={{
              label: "Buka Data Tutor",
              onClick: () => navigate("/pengelola/tutor/tambah"),
            }}
          />
        )}

        <Section
          title="Data akun"
          className={cn(
            "lg:col-start-2 lg:row-start-1",
            (role === "wali" || (role === "tutor" && !account)) &&
              "lg:row-span-2"
          )}
        >
          <Field>
            <FieldLabel htmlFor="name" required>
              Nama lengkap
            </FieldLabel>
            <Input
              id="name"
              placeholder="Masukkan nama lengkap"
              autoComplete="off"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "name-error" : undefined}
              {...nameField}
              onBlur={(e) => {
                void nameField.onBlur(e)
                if (!getValues("username") && e.target.value.trim()) {
                  setValue("username", usernameOf(e.target.value))
                }
              }}
            />
            {errors.name && (
              <FieldError id="name-error">{errors.name.message}</FieldError>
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
              autoComplete="off"
              placeholder="nama@email.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "email-error" : "email-help"}
              {...register("email")}
            />
            {errors.email ? (
              <FieldError id="email-error">{errors.email.message}</FieldError>
            ) : (
              <FieldDescription id="email-help">
                {account
                  ? "Dipakai untuk login dan notifikasi."
                  : "Password sementara dikirim ke email ini."}
              </FieldDescription>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="username" required>
              Username
            </FieldLabel>
            <Input
              id="username"
              autoComplete="off"
              autoCapitalize="none"
              placeholder="Contoh: sari.wulandari"
              aria-invalid={errors.username ? true : undefined}
              aria-describedby={errors.username ? "username-error" : undefined}
              {...register("username", {
                setValueAs: (v: string) => v.trim().toLowerCase(),
              })}
            />
            {errors.username && (
              <FieldError id="username-error">
                {errors.username.message}
              </FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="phone" required>
              No. WhatsApp
            </FieldLabel>
            <PhoneInput
              id="phone"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              {...register("phone")}
            />
            {errors.phone && (
              <FieldError id="phone-error">{errors.phone.message}</FieldError>
            )}
          </Field>
        </Section>

        {role === "wali" && (
          <Section title="Tautkan ke siswa" className="lg:col-start-1">
            <Controller
              control={control}
              name="studentIds"
              render={({ field }) => {
                const items = (students.data ?? []).map((s) => ({
                  value: s.id,
                  label: `${s.name} · Kelas ${s.grade}`,
                }))
                const nameOf = (id: string) =>
                  students.data?.find((s) => s.id === id)?.name ?? id
                return (
                  <Field>
                    <FieldLabel htmlFor="students">Siswa</FieldLabel>
                    <OptionSelect
                      multiple
                      searchable
                      id="students"
                      aria-describedby="students-help"
                      title="Pilih siswa"
                      placeholder={
                        students.isPending
                          ? "Memuat siswa…"
                          : "Pilih satu atau lebih siswa"
                      }
                      searchPlaceholder="Cari nama siswa…"
                      countNoun="siswa"
                      options={items}
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={students.isPending}
                      confirmLabel={(n) =>
                        n > 0 ? `Pilih ${n} siswa` : "Pilih"
                      }
                      renderValue={(value) =>
                        value.length <= 2
                          ? value.map(nameOf).join(", ")
                          : `${nameOf(value[0])} +${value.length - 1} siswa`
                      }
                    />
                    <FieldDescription id="students-help">
                      Opsional. Bisa ditautkan nanti dari detail akun.
                    </FieldDescription>
                  </Field>
                )
              }}
            />
          </Section>
        )}
      </form>
    </DetailScreen>
  )
}

function Section({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={cn("flex flex-col gap-ns-l", className)}>
      <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

export { FormAkun }
