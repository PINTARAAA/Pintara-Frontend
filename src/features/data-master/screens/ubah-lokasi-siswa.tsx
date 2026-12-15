import { useQuery } from "@tanstack/react-query"
import { Controller, useWatch } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  Button,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components"
import { isNotFoundError, studentQuery } from "@/features/data-master/api"
import { useStudentLocationForm } from "@/features/data-master/hooks"
import { AddressLocationField } from "@/features/lokasi"
import type { Student } from "@/types/data-master"

function UbahLokasiSiswa() {
  const { studentId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(studentQuery(studentId))

  if (query.data) return <LocationForm student={query.data} />

  return (
    <DetailScreen
      title="Ubah Alamat Siswa"
      backLabel="Profil Siswa"
      backTo={`/pengelola/siswa/${studentId}`}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat profil siswa…" />
      ) : isNotFoundError(query.error) ? (
        <DataState
          state="empty"
          title="Siswa tidak ditemukan"
          description="Data siswa ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Data Siswa",
            onClick: () => navigate("/pengelola/siswa", { replace: true }),
          }}
        />
      ) : (
        <DataState
          state="error"
          title="Profil siswa gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      )}
    </DetailScreen>
  )
}

function LocationForm({ student }: { student: Student }) {
  const { form, save, submit, goBack } = useStudentLocationForm(student)
  const { control, formState, setValue } = form
  const { errors } = formState
  const lat = useWatch({ control, name: "lat" })
  const lng = useWatch({ control, name: "lng" })

  return (
    <DetailScreen
      title="Ubah Alamat Siswa"
      backLabel="Profil Siswa"
      backTo={`/pengelola/siswa/${student.id}`}
      desktopHeader="page"
      desktopDescription={student.name}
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
        aria-label="Formulir ubah alamat siswa"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-l lg:max-w-[30rem]"
      >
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
            <FieldError id="address-error">{errors.address.message}</FieldError>
          ) : (
            <FieldDescription id="address-help">
              Rumah siswa tempat les berlangsung. Dipakai untuk menghitung jarak
              tutor.
            </FieldDescription>
          )}
        </Field>
      </form>
    </DetailScreen>
  )
}

export { UbahLokasiSiswa }
