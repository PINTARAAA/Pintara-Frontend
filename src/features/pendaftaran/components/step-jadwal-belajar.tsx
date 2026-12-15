import { Controller, useFormContext, useWatch } from "react-hook-form"

import {
  AlertBanner,
  Checkbox,
  Field,
  FieldError,
  FieldLabel,
  TimePicker,
} from "@/components"
import { FormGroup } from "@/features/pendaftaran/components/form-group"
import {
  DAY_OPTIONS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"

function StepJadwalBelajar({ showNote = true }: { showNote?: boolean } = {}) {
  const { control, formState } = useFormContext<PendaftaranInput>()
  const { errors } = formState
  const frequency = useWatch({ control, name: "frequency" })
  const days = useWatch({ control, name: "days" })
  const needed = Number(frequency) || 1
  const atLimit = days.length >= needed

  return (
    <>
      <FormGroup
        id="bagian-jadwal"
        className="scroll-mt-32 lg:scroll-mt-20"
        title="Pilihan hari *"
        description={`Pilih ${needed} hari sesuai frekuensi les (${needed}× per minggu).`}
        aria-describedby={errors.days ? "days-error" : undefined}
      >
        <Controller
          control={control}
          name="days"
          render={({ field }) => (
            <div className="@container">
              <div className="grid grid-cols-2 gap-x-ns-m gap-y-ns-l lg:gap-x-ns-2xl @md:grid-cols-3 @xl:grid-cols-6">
                {DAY_OPTIONS.map((day, i) => (
                  <Checkbox
                    key={day}
                    label={day}
                    ref={i === 0 ? field.ref : undefined}
                    checked={field.value.includes(day)}
                    disabled={atLimit && !field.value.includes(day)}
                    aria-invalid={errors.days ? true : undefined}
                    onCheckedChange={(checked) => {
                      field.onChange(
                        checked
                          ? DAY_OPTIONS.filter(
                              (d) => d === day || field.value.includes(d)
                            )
                          : field.value.filter((d) => d !== day)
                      )
                      field.onBlur()
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        />
        {errors.days && (
          <FieldError id="days-error">{errors.days.message}</FieldError>
        )}
      </FormGroup>

      <FormGroup
        title="Waktu belajar *"
        description={`Jam mulai yang diinginkan. Durasi mengikuti jenis sesi yang dipilih.`}
      >
        <Field className="lg:w-[calc(50%-var(--spacing-ns-m))]">
          <FieldLabel htmlFor="startTime" required>
            Jam mulai
          </FieldLabel>
          <Controller
            control={control}
            name="startTime"
            render={({ field }) => (
              <TimePicker
                id="startTime"
                start="07.00"
                end="20.00"
                value={field.value || null}
                onValueChange={(v) => {
                  field.onChange(v ?? "")
                  field.onBlur()
                }}
                invalid={!!errors.startTime}
              />
            )}
          />
          {errors.startTime && (
            <FieldError id="startTime-error">
              {errors.startTime.message}
            </FieldError>
          )}
        </Field>
      </FormGroup>

      {showNote && (
        <AlertBanner
          status="info"
          title="Jadwal belum final"
          description="Jadwal akan dikonfirmasi Pengelola LBB setelah tutor yang sesuai ditemukan."
        />
      )}
    </>
  )
}

export { StepJadwalBelajar }
