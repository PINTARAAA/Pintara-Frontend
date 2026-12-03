import type * as React from "react"
import { Controller, useFormContext } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  OptionSelect,
  PhoneInput,
} from "@/components"
import { FormGroup } from "@/features/pendaftaran/components/form-group"
import {
  GRADE_OPTIONS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"

/*
 * Kelas ber-grup SD/SMP/SMA (12 opsi): desktop Dropdown Grouped, mobile
 * Select sheet tanpa search · Figma "Pendaftaran / Step 1 - Pilih kelas".
 */
const GRADE_SELECT_OPTIONS = GRADE_OPTIONS.map((grade) => {
  const [number, level] = grade.split(" ")
  return { value: grade, label: `Kelas ${number}`, group: level }
})

/*
 * Langkah 1 · Data Wali & Siswa. `parentDescription` mengganti keterangan
 * Data Wali (pengelola memakai formulir ini untuk memperbaiki data);
 * `parentExtra` disisipkan di bawah isian wali (mis. pilihan sapaan).
 */
function StepDataSiswa({
  parentDescription = "Diambil dari akun Anda. Ubah jika nomor WhatsApp berbeda.",
  parentExtra,
}: {
  parentDescription?: string
  parentExtra?: React.ReactNode
} = {}) {
  const { register, control, formState } = useFormContext<PendaftaranInput>()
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
        title="Data Wali"
        description={parentDescription}
      >
        {/* Desktop: dua kolom sejajar (Figma "Row") */}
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

      <FormGroup title="Data Siswa">
        {/* Desktop: nama (2 bagian) + kelas (1 bagian) dalam satu baris */}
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
          <Input
            id="address"
            autoComplete="street-address"
            placeholder="Masukkan alamat lengkap"
            {...invalid("address")}
            {...register("address")}
          />
          {error("address") ?? (
            <FieldDescription>
              Alamat tempat les berlangsung, untuk mencocokkan jarak tutor.
            </FieldDescription>
          )}
        </Field>
      </FormGroup>
    </>
  )
}

export { StepDataSiswa }
