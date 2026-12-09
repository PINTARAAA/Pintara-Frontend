import type * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import {
  Controller,
  useForm,
  type Control,
  type FieldPath,
} from "react-hook-form"
import { z } from "zod"

import {
  AlertBanner,
  DetailScreen,
  Button,
  Checkbox,
  DataState,
  Field,
  FieldError,
  FieldLabel,
  TimePicker,
  toast,
} from "@/components"
import {
  scheduleConflictsOf,
  tutorAccountQuery,
  updateAvailability,
} from "@/features/akun/api"
import { FormGroup } from "@/features/pendaftaran/components"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError } from "@/lib/api"
import type { ScheduleConflict, TutorAvailability } from "@/types/akun"
import { DAYS, LEVELS, TUTOR_SUBJECTS } from "@/lib/constants"

const minutes = (t: string) => {
  const [h, m] = t.split(".").map(Number)
  return h * 60 + m
}

const availabilitySchema = z
  .object({
    days: z.array(z.string()).min(1, "Pilih minimal satu hari."),
    availableFrom: z.string().min(1, "Pilih jam mulai."),
    availableUntil: z.string().min(1, "Pilih jam selesai."),
    subjects: z.array(z.string()).min(1, "Pilih minimal satu mata pelajaran."),
    levels: z.array(z.string()).min(1, "Pilih minimal satu jenjang."),
  })
  .refine(
    (v) =>
      !v.availableFrom ||
      !v.availableUntil ||
      minutes(v.availableUntil) > minutes(v.availableFrom),
    {
      path: ["availableUntil"],
      message: "Jam selesai harus setelah jam mulai.",
    }
  )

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
  const goBack = useGoBack("/tutor/akun")
  const queryClient = useQueryClient()
  const [conflicts, setConflicts] = useState<ScheduleConflict[] | null>(null)
  const form = useForm<TutorAvailability>({
    resolver: zodResolver(availabilitySchema),
    mode: "onTouched",
    defaultValues: initial,
  })
  const { control, formState, setError } = form
  const { errors, isDirty } = formState

  const save = useMutation({
    mutationFn: updateAvailability,
    networkMode: "always",
    onSuccess: (account) => {
      queryClient.setQueryData(["akun", "tutor"], account)
      toast.success("Ketersediaan diperbarui", {
        description: "Pengelola LBB mendapat pemberitahuan perubahan ini.",
      })
      goBack()
    },
    onError: (error) => {
      const schedules = scheduleConflictsOf(error)
      if (schedules) {
        setConflicts(schedules)
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      if (isApiError(error) && error.hasFieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (field in initial) {
            setError(field as keyof TutorAvailability, { message })
          }
        }
        return
      }
      toast.error("Ketersediaan gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit((values) => {
    if (!isDirty) {
      goBack()
      return
    }
    setConflicts(null)
    save.mutate(values)
  })

  return (
    <DetailScreen
      title="Ubah Ketersediaan"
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
                  .map((part) => ` · ${part}`)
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
        className="flex flex-col gap-ns-2xl lg:max-w-[40rem]"
      >
        <Section title="Waktu mengajar">
          <CheckboxGroup
            control={control}
            name="days"
            title="Hari tersedia *"
            options={DAYS}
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
                    invalid={!!errors.availableUntil}
                  />
                  {errors.availableUntil && (
                    <FieldError>{errors.availableUntil.message}</FieldError>
                  )}
                </Field>
              )}
            />
          </div>
        </Section>

        <Section title="Yang diajar">
          <CheckboxGroup
            control={control}
            name="subjects"
            title="Mata pelajaran *"
            options={TUTOR_SUBJECTS}
            error={errors.subjects?.message}
          />
          <CheckboxGroup
            control={control}
            name="levels"
            title="Jenjang *"
            options={LEVELS}
            error={errors.levels?.message}
          />
        </Section>

        <p className="text-caption leading-normal text-grayscale-text-caption">
          Tarif per sesi tetap diatur Pengelola LBB.
        </p>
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
  control: Control<TutorAvailability>
  name: Extract<FieldPath<TutorAvailability>, "subjects" | "levels" | "days">
  title: string
  options: readonly string[]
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
                key={option}
                label={option}
                ref={i === 0 ? field.ref : undefined}
                checked={field.value.includes(option)}
                aria-invalid={error ? true : undefined}
                onCheckedChange={(checked) => {
                  field.onChange(
                    checked
                      ? options.filter(
                          (o) => o === option || field.value.includes(o)
                        )
                      : field.value.filter((o) => o !== option)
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
