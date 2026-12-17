import { Controller, useFormContext, useWatch } from "react-hook-form"

import {
  Checkbox,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  RadioGroup,
  RadioGroupItem,
} from "@/components"
import { FormGroup } from "@/features/pendaftaran/components/form-group"
import { useNeedsOptions } from "@/features/pendaftaran/hooks"
import {
  FREQUENCY_OPTIONS,
  MAX_SUBJECTS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"
import { formatRupiah } from "@/lib/format"

function StepKebutuhanBelajar() {
  const { register, control, formState, getValues, setValue } =
    useFormContext<PendaftaranInput>()
  const { errors } = formState
  const subjectIds = useWatch({ control, name: "subjectIds" })
  const options = useNeedsOptions()
  const minFrequency = Math.max(subjectIds.length, 1)
  const atLimit = subjectIds.length >= MAX_SUBJECTS

  const raiseFrequency = (count: number) => {
    const frequency = getValues("frequency")
    if (frequency && Number(frequency) < count) {
      setValue("frequency", String(count), { shouldValidate: true })
    }
  }

  return (
    <>
      <FormGroup
        id="bagian-kebutuhan"
        className="scroll-mt-32 lg:scroll-mt-20"
        title="Mata pelajaran *"
        description={`Pilih satu atau lebih mata pelajaran, maksimal ${MAX_SUBJECTS}.`}
        aria-describedby={errors.subjectIds ? "subjects-error" : undefined}
      >
        {options.isError ? (
          <FieldError>
            Daftar mata pelajaran gagal dimuat.{" "}
            <button
              type="button"
              className="underline"
              onClick={options.refetch}
            >
              Coba lagi
            </button>
          </FieldError>
        ) : (
          <Controller
            control={control}
            name="subjectIds"
            render={({ field }) => (
              <div className="contents lg:grid lg:grid-cols-3 lg:gap-x-ns-2xl lg:gap-y-ns-l">
                {options.subjects.map((subject, i) => (
                  <Checkbox
                    key={subject.id}
                    label={subject.name}
                    ref={i === 0 ? field.ref : undefined}
                    checked={field.value.includes(subject.id)}
                    disabled={atLimit && !field.value.includes(subject.id)}
                    aria-invalid={errors.subjectIds ? true : undefined}
                    onCheckedChange={(checked) => {
                      const next = checked
                        ? options.subjects
                            .filter(
                              (s) =>
                                s.id === subject.id ||
                                field.value.includes(s.id)
                            )
                            .map((s) => s.id)
                        : field.value.filter((id) => id !== subject.id)
                      field.onChange(next)
                      field.onBlur()
                      raiseFrequency(next.length)
                    }}
                  />
                ))}
              </div>
            )}
          />
        )}
        {errors.subjectIds && (
          <FieldError id="subjects-error">
            {errors.subjectIds.message}
          </FieldError>
        )}
      </FormGroup>

      <FormGroup
        title="Jenis sesi *"
        description="Menentukan durasi dan tarif per sesi les."
      >
        <Controller
          control={control}
          name="sessionTypeId"
          render={({ field }) => (
            <RadioGroup
              aria-label="Jenis sesi"
              aria-describedby={
                errors.sessionTypeId ? "session-type-error" : undefined
              }
              value={field.value || null}
              onValueChange={(v) => {
                field.onChange(v as string)
                field.onBlur()
              }}
              className="gap-ns-l lg:grid lg:grid-cols-2 lg:gap-x-ns-2xl"
            >
              {options.sessionTypes.map((type, i) => (
                <RadioGroupItem
                  key={type.id}
                  value={type.id}
                  label={`${type.name}, ${type.durationMinutes} menit, ${formatRupiah(type.pricePerSession)}/sesi`}
                  ref={i === 0 ? field.ref : undefined}
                  aria-invalid={errors.sessionTypeId ? true : undefined}
                />
              ))}
            </RadioGroup>
          )}
        />
        {errors.sessionTypeId && (
          <FieldError id="session-type-error">
            {errors.sessionTypeId.message}
          </FieldError>
        )}
      </FormGroup>

      <FormGroup
        title="Frekuensi les *"
        description={
          subjectIds.length > 1
            ? `Jumlah pertemuan per minggu. Satu pertemuan untuk satu mata pelajaran, jadi ${subjectIds.length} mapel butuh minimal ${subjectIds.length}× per minggu.`
            : "Jumlah pertemuan per minggu. Satu pertemuan untuk satu mata pelajaran."
        }
      >
        <Controller
          control={control}
          name="frequency"
          render={({ field }) => (
            <RadioGroup
              aria-label="Frekuensi les"
              aria-describedby={
                errors.frequency ? "frequency-error" : undefined
              }
              value={field.value || null}
              onValueChange={(v) => {
                field.onChange(v as string)
                field.onBlur()
              }}
              className="gap-ns-l lg:grid lg:grid-cols-3 lg:gap-x-ns-2xl"
            >
              {FREQUENCY_OPTIONS.map((option, i) => (
                <RadioGroupItem
                  key={option.value}
                  value={option.value}
                  label={option.label}
                  disabled={Number(option.value) < minFrequency}
                  ref={i === 0 ? field.ref : undefined}
                  aria-invalid={errors.frequency ? true : undefined}
                />
              ))}
            </RadioGroup>
          )}
        />
        {errors.frequency && (
          <FieldError id="frequency-error">
            {errors.frequency.message}
          </FieldError>
        )}
      </FormGroup>

      <FormGroup title="Catatan kebutuhan belajar">
        <Field>
          <FieldLabel htmlFor="notes">Catatan</FieldLabel>
          <Input
            id="notes"
            placeholder="Contoh: persiapan ujian akhir semester"
            aria-invalid={errors.notes ? true : undefined}
            aria-describedby={errors.notes ? "notes-error" : undefined}
            {...register("notes")}
          />
          {errors.notes ? (
            <FieldError id="notes-error">{errors.notes.message}</FieldError>
          ) : (
            <FieldDescription>
              Opsional. Bantu kami memilih tutor yang tepat.
            </FieldDescription>
          )}
        </Field>
      </FormGroup>
    </>
  )
}

export { StepKebutuhanBelajar }
