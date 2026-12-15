import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import {
  Controller,
  useWatch,
  type Control,
  type FieldPath,
} from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  Button,
  Checkbox,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  TimePicker,
  PhoneInput,
} from "@/components"
import { isNotFoundError, tutorQuery } from "@/features/data-master/api"
import { useTutorForm } from "@/features/data-master/hooks"
import type { Tutor } from "@/types/data-master"
import type { TutorFormInput } from "@/features/data-master/schemas"
import { FormGroup } from "@/features/pendaftaran/components"
import { AddressLocationField } from "@/features/lokasi"
import { useSubjectOptions } from "@/features/master-data"
import { DAYS, LEVELS } from "@/lib/constants"

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }))
const LEVEL_OPTIONS = toOptions(LEVELS)
const DAY_OPTIONS = toOptions(DAYS)

function FormTutor() {
  const { tutorId } = useParams()
  const navigate = useNavigate()
  const query = useQuery({ ...tutorQuery(tutorId ?? ""), enabled: !!tutorId })

  if (!tutorId) return <TutorForm />
  if (query.data) return <TutorForm tutor={query.data} />

  return (
    <DetailScreen
      title="Ubah Profil Tutor"
      backLabel="Profil Tutor"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat profil tutor…" />
      ) : isNotFoundError(query.error) ? (
        <DataState
          state="empty"
          title="Tutor tidak ditemukan"
          description="Data tutor ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Data Tutor",
            onClick: () => navigate("/pengelola/tutor", { replace: true }),
          }}
        />
      ) : (
        <DataState
          state="error"
          title="Profil tutor gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      )}
    </DetailScreen>
  )
}

function TutorForm({ tutor }: { tutor?: Tutor }) {
  const { form, save, submit, goBack } = useTutorForm(tutor)
  const { register, control, formState, setValue } = form
  const { errors } = formState
  const lat = useWatch({ control, name: "lat" })
  const lng = useWatch({ control, name: "lng" })
  const { options: subjectOptions } = useSubjectOptions()

  return (
    <DetailScreen
      title={tutor ? "Ubah Profil Tutor" : "Tambah Tutor"}
      backLabel={tutor ? "Profil Tutor" : "Data Tutor"}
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
              : tutor
                ? "Simpan Perubahan"
                : "Simpan Tutor"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        aria-label={tutor ? "Formulir ubah tutor" : "Formulir tambah tutor"}
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-12"
      >
        <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
          <Section title="Identitas">
            <Field>
              <FieldLabel htmlFor="name" required>
                Nama lengkap
              </FieldLabel>
              <Input
                id="name"
                placeholder="Masukkan nama lengkap"
                autoComplete="name"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name")}
              />
              {errors.name && (
                <FieldError id="name-error">{errors.name.message}</FieldError>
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
                  Dipakai untuk login dan notifikasi.
                </FieldDescription>
              )}
            </Field>
          </Section>

          <Section title="Kualifikasi">
            <Field>
              <FieldLabel htmlFor="education" required>
                Pendidikan terakhir & jurusan
              </FieldLabel>
              <Input
                id="education"
                placeholder="Contoh: S1 Pendidikan Matematika"
                aria-invalid={errors.education ? true : undefined}
                aria-describedby={
                  errors.education ? "education-error" : undefined
                }
                {...register("education")}
              />
              {errors.education && (
                <FieldError id="education-error">
                  {errors.education.message}
                </FieldError>
              )}
            </Field>
            <CheckboxGroup
              control={control}
              name="subjectIds"
              title="Mata pelajaran *"
              options={subjectOptions}
              error={errors.subjectIds?.message}
            />
            <CheckboxGroup
              control={control}
              name="levels"
              title="Jenjang *"
              options={LEVEL_OPTIONS}
              error={errors.levels?.message}
            />
          </Section>
        </div>

        <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
          <Section title="Ketersediaan & lokasi">
            <CheckboxGroup
              control={control}
              name="days"
              title="Hari tersedia *"
              options={DAY_OPTIONS}
              error={errors.days?.message}
            />
            <div className="grid grid-cols-2 gap-ns-m">
              <Controller
                control={control}
                name="from"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="from" required>
                      Jam mulai
                    </FieldLabel>
                    <TimePicker
                      id="from"
                      start="07.00"
                      end="20.00"
                      value={field.value || null}
                      onValueChange={(v) => {
                        field.onChange(v ?? "")
                        field.onBlur()
                      }}
                      invalid={!!errors.from}
                    />
                    {errors.from && (
                      <FieldError>{errors.from.message}</FieldError>
                    )}
                  </Field>
                )}
              />
              <Controller
                control={control}
                name="until"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="until" required>
                      Jam selesai
                    </FieldLabel>
                    <TimePicker
                      id="until"
                      start="08.30"
                      end="21.30"
                      value={field.value || null}
                      onValueChange={(v) => {
                        field.onChange(v ?? "")
                        field.onBlur()
                      }}
                      invalid={!!errors.until}
                    />
                    {errors.until && (
                      <FieldError>{errors.until.message}</FieldError>
                    )}
                  </Field>
                )}
              />
            </div>
            <Field>
              <FieldLabel htmlFor="address" required>
                Alamat domisili
              </FieldLabel>
              <Controller
                control={control}
                name="address"
                render={({ field }) => (
                  <AddressLocationField
                    id="address"
                    address={field.value}
                    onAddressChange={field.onChange}
                    onBlur={field.onBlur}
                    coordinates={
                      lat != null && lng != null ? { lat, lng } : null
                    }
                    onLocationPick={(location) => {
                      setValue("lat", location.lat, { shouldDirty: true })
                      setValue("lng", location.lng, { shouldDirty: true })
                      if (location.address) field.onChange(location.address)
                    }}
                    onLocationClear={() => {
                      setValue("lat", undefined, { shouldDirty: true })
                      setValue("lng", undefined, { shouldDirty: true })
                    }}
                    inputProps={{
                      ref: field.ref,
                      placeholder: "Ketik alamat atau pilih di peta",
                      "aria-invalid": errors.address ? true : undefined,
                      "aria-describedby": errors.address
                        ? "address-error"
                        : "address-help",
                    }}
                  />
                )}
              />
              {errors.address ? (
                <FieldError id="address-error">
                  {errors.address.message}
                </FieldError>
              ) : (
                <FieldDescription id="address-help">
                  Dipakai untuk menghitung jarak ke siswa.
                </FieldDescription>
              )}
            </Field>
          </Section>
        </div>
      </form>
    </DetailScreen>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-ns-l">
      <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

function CheckboxGroup({
  control,
  name,
  title,
  options,
  error,
}: {
  control: Control<TutorFormInput>
  name: Extract<FieldPath<TutorFormInput>, "subjectIds" | "levels" | "days">
  title: string
  options: readonly { value: string; label: string }[]
  error?: string
}) {
  const errorId = `${name}-error`
  return (
    <FormGroup
      title={<span className="text-subtitle">{title}</span>}
      aria-describedby={error ? errorId : undefined}
    >
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className="grid grid-cols-2 gap-x-ns-l *:min-h-12 lg:flex lg:flex-wrap lg:gap-x-ns-2xl lg:*:min-h-10">
            {options.map((option, i) => (
              <Checkbox
                key={option.value}
                label={option.label}
                ref={i === 0 ? field.ref : undefined}
                checked={field.value.includes(option.value)}
                aria-invalid={error ? true : undefined}
                onCheckedChange={(checked) => {
                  field.onChange(
                    checked
                      ? options
                          .map((o) => o.value)
                          .filter(
                            (v) => v === option.value || field.value.includes(v)
                          )
                      : field.value.filter((v) => v !== option.value)
                  )
                  field.onBlur()
                }}
              />
            ))}
          </div>
        )}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </FormGroup>
  )
}

export { FormTutor }
