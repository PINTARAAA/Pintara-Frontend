import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Controller, FormProvider, useForm } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  Button,
  DataState,
  DetailScreen,
  Field,
  FieldError,
  FieldLabel,
  OptionSelect,
  toast,
} from "@/components"
import {
  StepDataSiswa,
  StepJadwalBelajar,
  StepKebutuhanBelajar,
} from "@/features/pendaftaran/components"
import {
  isAlreadyProcessedError,
  isNotFoundError,
  registrationQuery,
  updateRegistration,
} from "@/features/verifikasi/api"
import {
  registrationEditSchema,
  SALUTATION_OPTIONS,
  type RegistrationEditInput,
} from "@/features/verifikasi/schemas"
import { useGoBack } from "@/hooks"
import { applyFieldErrors, getErrorMessage, isApiError } from "@/lib/api"
import { formatPhone } from "@/lib/format"
import type { PengelolaRegistration } from "@/types/verifikasi"

/*
 * P2 · Perbaiki Data Pendaftaran · PUT /pengelola/pendaftaran/:id
 *
 * Dibuka dari menu ⋯ "Perbaiki data" di Detail Pendaftaran, hanya selama
 * pendaftaran menunggu verifikasi. Isiannya sama dengan formulir pendaftaran
 * wali (W2) dalam satu halaman: Data Wali (+ sapaan) & Siswa → Kebutuhan
 * Belajar → Jadwal Belajar. Setelah diverifikasi/ditolak data terkunci
 * (409 already_processed).
 */
const LIST = "/pengelola/pendaftaran"

const SALUTATION_SELECT_OPTIONS = SALUTATION_OPTIONS.map((value) => ({
  value,
  label: value,
}))

const FORM_FIELDS = Object.keys(
  registrationEditSchema.shape
) as (keyof RegistrationEditInput)[]

const toForm = (r: PengelolaRegistration): RegistrationEditInput => ({
  parentName: r.parent.name,
  parentSalutation: r.parent.salutation === "Bapak" ? "Bapak" : "Ibu",
  parentPhone: formatPhone(r.parent.whatsapp),
  studentName: r.student.name,
  grade: `${r.student.grade} ${r.student.level}`,
  school: r.student.school,
  address: r.student.address,
  subjects: r.needs.subjects,
  frequency: String(r.needs.perWeek),
  notes: r.needs.notes ?? "",
  days: r.needs.days,
  startTime: r.needs.startTime,
})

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
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const detailKey = registrationQuery(registration.id).queryKey
  const toDetail = () =>
    navigate(`${LIST}/${registration.id}`, { replace: true })

  const form = useForm<RegistrationEditInput>({
    resolver: zodResolver(registrationEditSchema),
    mode: "onTouched",
    defaultValues: toForm(registration),
  })
  const { errors } = form.formState

  const save = useMutation({
    mutationFn: (values: RegistrationEditInput) =>
      updateRegistration(registration.id, values),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey, updated)
      void queryClient.invalidateQueries({ queryKey: ["verifikasi", "daftar"] })
      toast.success("Data pendaftaran diperbarui")
      toDetail()
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Pendaftaran sudah diproses", {
          description: "Data tidak bisa diubah lagi. Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({ queryKey: ["verifikasi"] })
        toDetail()
        return
      }
      if (
        isApiError(error) &&
        applyFieldErrors(error, form.setError, FORM_FIELDS)
      ) {
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      toast.error("Perubahan gagal disimpan", {
        /* Pesan BE tidak selalu diakhiri titik */
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = form.handleSubmit(
    (values) => save.mutate(values),
    () => window.scrollTo({ top: 0, behavior: "smooth" })
  )

  return (
    <DetailScreen
      title="Perbaiki Data"
      backLabel="Detail Pendaftaran"
      desktopHeader="page"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          {/* Batal hanya di desktop, seperti formulir pengelola lainnya */}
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
      <p className="text-caption text-grayscale-text-caption leading-normal">
        {registration.number} · Perbaikan langsung tersimpan tanpa
        mengirim notifikasi ke wali.
      </p>

      <FormProvider {...form}>
        <form
          noValidate
          aria-label="Formulir perbaiki data pendaftaran"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
          className="gap-ns-2xl flex flex-col"
        >
          <StepDataSiswa
            parentDescription="Sesuai isian wali saat mendaftar."
            parentExtra={
              /* Desktop: setengah lebar, sejajar kolom Nama wali */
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
                        aria-invalid={errors.parentSalutation ? true : undefined}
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
