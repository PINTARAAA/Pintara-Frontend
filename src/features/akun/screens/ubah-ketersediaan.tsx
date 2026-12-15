import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Controller, type Control, type FieldPath } from "react-hook-form"

import {
  AlertBanner,
  DetailScreen,
  Button,
  Checkbox,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  TimePicker,
} from "@/components"
import { tutorAccountQuery } from "@/features/akun/api"
import { useAvailabilityForm } from "@/features/akun/hooks"
import { FormGroup } from "@/features/pendaftaran/components"
import { useSubjectOptions } from "@/features/master-data"
import type { TutorAvailability, TutorAvailabilityInput } from "@/types/akun"
import { DAYS, LEVELS } from "@/lib/constants"

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }))
const LEVEL_OPTIONS = toOptions(LEVELS)
const DAY_OPTIONS = toOptions(DAYS)

function UbahKetersediaan() {
  const query = useQuery(tutorAccountQuery())

  if (query.data) {
    return <AvailabilityForm initial={query.data.availability} />
  }

  return (
    <DetailScreen
      title="Ubah Ketersediaan"
      backLabel="Akun"
      desktopHeader="page"
    >
      {query.isError ? (
        <DataState
          state="error"
          title="Akun gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState state="loading" loadingLabel="Memuat ketersediaan…" />
      )}
    </DetailScreen>
  )
}

function AvailabilityForm({ initial }: { initial: TutorAvailability }) {
  const { form, save, submit, conflicts, goBack } = useAvailabilityForm(initial)
  const { options: subjectOptions } = useSubjectOptions()
  const { control, formState } = form
  const { errors } = formState

  return (
    <DetailScreen
      title="Ubah Ketersediaan"
      backLabel="Akun"
      desktopHeader="page"
      desktopWidth="wide"
      desktopActions="none"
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
      {conflicts && (
        <div className="flex flex-col gap-ns-m">
          <AlertBanner
            status="error"
            title={`Bentrok dengan ${conflicts.length} jadwal les aktif`}
            description="Jadwal berikut berada di luar hari atau jam yang Anda pilih. Hubungi Pengelola LBB untuk memindahkannya lebih dulu, atau sesuaikan ketersediaan Anda."
          />
          <ul className="flex flex-col gap-ns-s text-subtitle leading-normal text-grayscale-text-body">
            {conflicts.map((s) => (
              <li
                key={s.id}
                className="rounded-md border border-grayscale-surface-default p-ns-m"
              >
                <span className="font-bold text-grayscale-text-title">
                  {s.day}, {s.startTime}–{s.endTime}
                </span>
                {[s.subject, s.studentName]
                  .filter(Boolean)
                  .map((part) => `, ${part}`)
                  .join("")}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        noValidate
        aria-label="Formulir ubah ketersediaan"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-2xl"
      >
        <div className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-2 lg:items-stretch">
          <Section title="Waktu mengajar">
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
                name="availableFrom"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="availableFrom" required>
                      Jam mulai
                    </FieldLabel>
                    <TimePicker
                      id="availableFrom"
                      start="07.00"
                      end="20.00"
                      value={field.value || null}
                      onValueChange={(v) => {
                        field.onChange(v ?? "")
                        field.onBlur()
                      }}
                      helper={null}
                      invalid={!!errors.availableFrom}
                    />
                    {errors.availableFrom && (
                      <FieldError>{errors.availableFrom.message}</FieldError>
                    )}
                  </Field>
                )}
              />
              <Controller
                control={control}
                name="availableUntil"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="availableUntil" required>
                      Jam selesai
                    </FieldLabel>
                    <TimePicker
                      id="availableUntil"
                      start="08.30"
                      end="21.30"
                      value={field.value || null}
                      onValueChange={(v) => {
                        field.onChange(v ?? "")
                        field.onBlur()
                      }}
                      helper={null}
                      invalid={!!errors.availableUntil}
                    />
                    {errors.availableUntil && (
                      <FieldError>{errors.availableUntil.message}</FieldError>
                    )}
                  </Field>
                )}
              />
              <div className="col-span-2">
                <FieldDescription>
                  Ketik 4 angka, mis. 0905 jadi 09.05.
                </FieldDescription>
              </div>
            </div>
          </Section>

          <Section title="Yang diajar">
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

        <AlertBanner
          status="info"
          title="Honor tidak berubah lewat form ini"
          description="Honor per sesi tetap diatur Pengelola LBB lewat jenis sesi."
        />

        <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-l lg:flex">
          <Button variant="secondary" onClick={() => goBack()}>
            Batal
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : "Simpan Perubahan"}
          </Button>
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
    <section className="flex flex-col gap-ns-l lg:rounded-(--comp-radius-md) lg:border lg:border-grayscale-border-default lg:p-ns-2xl">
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
  control: Control<TutorAvailabilityInput>
  name: Extract<
    FieldPath<TutorAvailabilityInput>,
    "subjectIds" | "levels" | "days"
  >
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

export { UbahKetersediaan }
