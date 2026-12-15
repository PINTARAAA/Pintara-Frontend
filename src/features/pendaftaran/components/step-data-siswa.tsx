import type * as React from "react"
import { Controller, useFormContext, useWatch } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  OptionSelect,
  PhoneInput,
} from "@/components"
import { AddressLocationField } from "@/features/lokasi"
import { FormGroup } from "@/features/pendaftaran/components/form-group"
import {
  GRADE_OPTIONS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"

const GRADE_SELECT_OPTIONS = GRADE_OPTIONS.map((grade) => {
  const [number, level] = grade.split(" ")
  return { value: grade, label: `Kelas ${number}`, group: level }
})

function StepDataSiswa({
  parentDescription = "Diambil dari akun Anda. Ubah jika nomor WhatsApp berbeda.",
  parentExtra,
}: {
  parentDescription?: string
  parentExtra?: React.ReactNode
} = {}) {
  const { register, control, formState, setValue } =
    useFormContext<PendaftaranInput>()
  const lat = useWatch({ control, name: "lat" })
  const lng = useWatch({ control, name: "lng" })
  const { errors } = formState

  const invalid = (name: keyof PendaftaranInput) =>
    errors[name]
      ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` }
      : {}

  const error = (name: keyof PendaftaranInput) =>
    errors[name] && (
      <FieldError id={`${name}-error`}>{errors[name]?.message}</FieldError>
    )

  return (
    <>
      <FormGroup
        id="bagian-wali"
        className="scroll-mt-32 lg:scroll-mt-20"
        title="Data Wali"
        description={parentDescription}
      >
        <div className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-ns-2xl">
          <Field>
            <FieldLabel htmlFor="parentName" required>
              Nama wali
            </FieldLabel>
            <Input
              id="parentName"
              autoComplete="name"
              placeholder="Masukkan nama wali"
              {...invalid("parentName")}
              {...register("parentName")}
            />
            {error("parentName")}
          </Field>
          <Field>
            <FieldLabel htmlFor="parentPhone" required>
              No. WhatsApp wali
            </FieldLabel>
            <PhoneInput
              id="parentPhone"
              {...invalid("parentPhone")}
              {...register("parentPhone")}
            />
            {error("parentPhone")}
          </Field>
        </div>
        {parentExtra}
      </FormGroup>

      <FormGroup
        id="bagian-siswa"
        className="scroll-mt-32 lg:scroll-mt-20"
        title="Data Siswa"
      >
        <div className="contents lg:grid lg:grid-cols-[2fr_1fr] lg:items-start lg:gap-ns-2xl">
          <Field>
            <FieldLabel htmlFor="studentName" required>
              Nama lengkap siswa
            </FieldLabel>
            <Input
              id="studentName"
              placeholder="Masukkan nama lengkap siswa"
              {...invalid("studentName")}
              {...register("studentName")}
            />
            {error("studentName")}
          </Field>
          <Field>
            <FieldLabel htmlFor="grade" required>
              Kelas
            </FieldLabel>
            <Controller
              control={control}
              name="grade"
              render={({ field }) => (
                <OptionSelect
                  id="grade"
                  triggerRef={field.ref}
                  title="Pilih kelas"
                  placeholder="Pilih kelas"
                  options={GRADE_SELECT_OPTIONS}
                  value={field.value || null}
                  onValueChange={(v) => {
                    field.onChange(v ?? "")
                    field.onBlur()
                  }}
                  onBlur={field.onBlur}
                  renderValue={(v) => v}
                  {...invalid("grade")}
                />
              )}
            />
            {error("grade")}
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="school" required>
            Nama sekolah
          </FieldLabel>
          <Input
            id="school"
            placeholder="Contoh: SMP Negeri 1 Bangkalan"
            {...invalid("school")}
            {...register("school")}
          />
          {error("school")}
        </Field>
        <Field>
          <FieldLabel htmlFor="address" required>
            Alamat les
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
                coordinates={lat != null && lng != null ? { lat, lng } : null}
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
                  placeholder: "Ketik alamat lengkap atau pilih di peta",
                  ...invalid("address"),
                }}
              />
            )}
          />
          {error("address") ?? (
            <FieldDescription>
              Tempat les berlangsung (rumah siswa). Dipakai untuk mencocokkan
              jarak tutor.
            </FieldDescription>
          )}
        </Field>
      </FormGroup>
    </>
  )
}

export { StepDataSiswa }
