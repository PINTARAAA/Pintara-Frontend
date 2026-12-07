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
import {
  FREQUENCY_OPTIONS,
  MAX_SUBJECTS,
  SUBJECT_OPTIONS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"

/*
 * Langkah 2 · Kebutuhan Belajar
 *
 * Satu pertemuan untuk satu mata pelajaran: frekuensi di bawah jumlah mapel
 * dinonaktifkan dan ikut naik bila wali menambah mapel; mapel dibatasi
 * MAX_SUBJECTS (frekuensi terbanyak).
 */
function StepKebutuhanBelajar() {
  const { register, control, formState, getValues, setValue } =
    useFormContext<PendaftaranInput>()
  const { errors } = formState
  const subjects = useWatch({ control, name: "subjects" })
  const minFrequency = Math.max(subjects.length, 1)
  const atLimit = subjects.length >= MAX_SUBJECTS

  /* Frekuensi terpilih yang tidak lagi cukup ikut dinaikkan */
  const raiseFrequency = (count: number) => {
    const frequency = getValues("frequency")
    if (frequency && Number(frequency) < count) {
      setValue("frequency", String(count), { shouldValidate: true })
    }
  }

  return (
    <>
      <FormGroup
        title="Mata pelajaran *"
        description={`Pilih satu atau lebih mata pelajaran, maksimal ${MAX_SUBJECTS}.`}
        aria-describedby={errors.subjects ? "subjects-error" : undefined}
      >
        <Controller
          control={control}
          name="subjects"
          render={({ field }) => (
            /* Desktop: tiga kolom (Figma "Row" × 2) */
            <div className="contents lg:grid lg:grid-cols-3 lg:gap-x-ns-2xl lg:gap-y-ns-l">
              {SUBJECT_OPTIONS.map((subject, i) => (
                <Checkbox
                  key={subject}
                  label={subject}
                  ref={i === 0 ? field.ref : undefined}
                  checked={field.value.includes(subject)}
                  disabled={atLimit && !field.value.includes(subject)}
                  aria-invalid={errors.subjects ? true : undefined}
                  onCheckedChange={(checked) => {
                    const next = checked
                      ? SUBJECT_OPTIONS.filter(
                          (s) => s === subject || field.value.includes(s)
                        )
                      : field.value.filter((s) => s !== subject)
                    field.onChange(next)
                    field.onBlur()
                    raiseFrequency(next.length)
                  }}
                />
              ))}
            </div>
          )}
        />
        {errors.subjects && (
          <FieldError id="subjects-error">{errors.subjects.message}</FieldError>
        )}
      </FormGroup>

      <FormGroup
        title="Frekuensi les *"
        description={
          subjects.length > 1
            ? `Jumlah pertemuan per minggu. Satu pertemuan untuk satu mata pelajaran, jadi ${subjects.length} mapel butuh minimal ${subjects.length}× per minggu.`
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
