import { useQuery } from "@tanstack/react-query"
import { Controller, FormProvider } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  Button,
  DataState,
  DetailScreen,
  Field,
  FieldError,
  FieldLabel,
  OptionSelect,
} from "@/components"
import {
  StepDataSiswa,
  StepJadwalBelajar,
  StepKebutuhanBelajar,
} from "@/features/pendaftaran/components"
import { BagianFormulirNav } from "@/features/verifikasi/components"
import { isNotFoundError, registrationQuery } from "@/features/verifikasi/api"
import { useRegistrationEditForm } from "@/features/verifikasi/hooks"
import { SALUTATION_OPTIONS } from "@/features/verifikasi/schemas"
import { getErrorMessage } from "@/lib/api"
import type { PengelolaRegistration } from "@/types/verifikasi"

const LIST = "/pengelola/pendaftaran"

const BAGIAN = [
  {
    id: "bagian-wali",
    label: "Wali",
    fields: ["parentName", "parentPhone", "parentSalutation"],
  },
  {
    id: "bagian-siswa",
    label: "Siswa",
    fields: ["studentName", "grade", "school", "address"],
  },
  {
    id: "bagian-kebutuhan",
    label: "Kebutuhan belajar",
    fields: ["subjectIds", "sessionTypeId", "frequency", "notes"],
  },
  { id: "bagian-jadwal", label: "Jadwal", fields: ["days", "startTime"] },
] as const

const SALUTATION_SELECT_OPTIONS = SALUTATION_OPTIONS.map((value) => ({
  value,
  label: value,
}))

function PerbaikiPendaftaran() {
  const { registrationId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(registrationQuery(registrationId))
  const registration = query.data
  const toDetail = () =>
    navigate(`${LIST}/${registrationId}`, { replace: true })

  if (registration?.status === "menunggu_verifikasi") {
    return <EditForm registration={registration} />
  }

  return (
    <DetailScreen
      title="Perbaiki Data"
      backLabel="Detail Pendaftaran"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pendaftaran…" />
      ) : registration ? (
        <DataState
          state="empty"
          title="Data sudah terkunci"
          description="Data pendaftaran hanya bisa diperbaiki sebelum diverifikasi atau ditolak."
          action={{ label: "Kembali ke Detail", onClick: toDetail }}
        />
      ) : isNotFoundError(query.error) ? (
        <DataState
          state="empty"
          title="Pendaftaran tidak ditemukan"
          description="Pendaftaran ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Pendaftaran",
            onClick: () => navigate(LIST, { replace: true }),
          }}
        />
      ) : (
        <DataState
          state="error"
          title="Pendaftaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      )}
    </DetailScreen>
  )
}

function EditForm({ registration }: { registration: PengelolaRegistration }) {
  const { form, save, submit, goBack } = useRegistrationEditForm(registration)
  const { errors } = form.formState
  const bagian = BAGIAN.map((b) => ({
    id: b.id,
    label: b.label,
    invalid: b.fields.some((f) => f in errors),
  }))

  return (
    <DetailScreen
      title="Perbaiki Data"
      backLabel="Detail Pendaftaran"
      desktopHeader="page"
      desktopWidth="wide"
      subheader={<BagianFormulirNav items={bagian} />}
      desktopSubheader="hidden"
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
      <BagianFormulirNav
        items={bagian}
        className="sticky top-0 z-10 -mx-(--gutter) hidden bg-grayscale-surface-default px-(--gutter) py-ns-s lg:block"
      />
      <p className="text-caption leading-normal text-grayscale-text-caption">
        {registration.number}: perbaikan langsung tersimpan tanpa mengirim
        notifikasi ke wali.
      </p>

      <FormProvider {...form}>
        <form
          noValidate
          aria-label="Formulir perbaiki data pendaftaran"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
          className="flex flex-col gap-ns-2xl lg:block lg:columns-2 lg:gap-x-ns-2xl lg:*:mb-ns-2xl lg:*:break-inside-avoid"
        >
          <StepDataSiswa
            parentDescription="Sesuai isian wali saat mendaftar."
            parentExtra={
              <div className="contents lg:grid lg:grid-cols-2 lg:gap-ns-2xl">
                <Field>
                  <FieldLabel htmlFor="parentSalutation" required>
                    Sapaan wali
                  </FieldLabel>
                  <Controller
                    control={form.control}
                    name="parentSalutation"
                    render={({ field }) => (
                      <OptionSelect
                        id="parentSalutation"
                        triggerRef={field.ref}
                        title="Pilih sapaan"
                        placeholder="Pilih sapaan"
                        options={SALUTATION_SELECT_OPTIONS}
                        value={field.value || null}
                        onValueChange={(v) => {
                          field.onChange(v ?? "")
                          field.onBlur()
                        }}
                        onBlur={field.onBlur}
                        renderValue={(v) => v}
                        aria-invalid={
                          errors.parentSalutation ? true : undefined
                        }
                        aria-describedby={
                          errors.parentSalutation
                            ? "parentSalutation-error"
                            : undefined
                        }
                      />
                    )}
                  />
                  {errors.parentSalutation && (
                    <FieldError id="parentSalutation-error">
                      {errors.parentSalutation.message}
                    </FieldError>
                  )}
                </Field>
              </div>
            }
          />
          <StepKebutuhanBelajar />
          <StepJadwalBelajar showNote={false} />
        </form>
      </FormProvider>
    </DetailScreen>
  )
}

export { PerbaikiPendaftaran }
