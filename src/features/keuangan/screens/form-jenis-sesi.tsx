import { useQuery } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  Button,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Switch,
} from "@/components"
import { useSessionTypeForm } from "@/features/keuangan/hooks"
import { allSessionTypesQuery } from "@/features/master-data"
import { formatRupiah } from "@/lib/format"
import type { SessionType } from "@/types/master-data"

const digitsOnly = (value: string) => Number(value.replace(/\D/g, "")) || 0
const LIST_PATH = "/pengelola/laporan-keuangan/jenis-sesi"

function FormJenisSesi() {
  const { sessionTypeId } = useParams()
  const navigate = useNavigate()
  const query = useQuery({
    ...allSessionTypesQuery(),
    enabled: !!sessionTypeId,
  })

  if (!sessionTypeId) return <SessionTypeForm />
  const found = query.data?.find((type) => type.id === sessionTypeId)
  if (found) return <SessionTypeForm sessionType={found} />

  return (
    <DetailScreen
      title="Ubah Jenis Sesi"
      backLabel="Jenis Sesi"
      backTo={LIST_PATH}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jenis sesi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Jenis sesi gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title="Jenis sesi tidak ditemukan"
          description="Data ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Jenis Sesi",
            onClick: () => navigate(LIST_PATH, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function SessionTypeForm({ sessionType }: { sessionType?: SessionType }) {
  const { form, save, submit, goBack } = useSessionTypeForm(sessionType)
  const { register, control, formState } = form
  const { errors } = formState

  return (
    <DetailScreen
      title={sessionType ? "Ubah Jenis Sesi" : "Tambah Jenis Sesi"}
      backLabel="Jenis Sesi"
      backTo={LIST_PATH}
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
            {save.isPending ? "Menyimpan…" : "Simpan"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        aria-label="Formulir jenis sesi"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-l lg:max-w-xl"
      >
        <Field>
          <FieldLabel htmlFor="name" required>
            Nama jenis sesi
          </FieldLabel>
          <Input
            id="name"
            placeholder="Contoh: Bimbel SMP"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...register("name")}
          />
          {errors.name && (
            <FieldError id="name-error">{errors.name.message}</FieldError>
          )}
        </Field>

        <Controller
          control={control}
          name="durationMinutes"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="durationMinutes" required>
                Durasi (menit)
              </FieldLabel>
              <Input
                id="durationMinutes"
                ref={field.ref}
                inputMode="numeric"
                autoComplete="off"
                value={field.value > 0 ? String(field.value) : ""}
                onChange={(e) => field.onChange(digitsOnly(e.target.value))}
                onBlur={field.onBlur}
                aria-invalid={errors.durationMinutes ? true : undefined}
                aria-describedby={
                  errors.durationMinutes ? "duration-error" : "duration-help"
                }
              />
              {errors.durationMinutes ? (
                <FieldError id="duration-error">
                  {errors.durationMinutes.message}
                </FieldError>
              ) : (
                <FieldDescription id="duration-help">
                  Jam selesai di jadwal dihitung otomatis dari durasi ini.
                </FieldDescription>
              )}
            </Field>
          )}
        />

        <MoneyField
          control={control}
          name="pricePerSession"
          label="Tarif per sesi (ditagihkan ke wali)"
          error={errors.pricePerSession?.message}
        />
        <MoneyField
          control={control}
          name="tutorHonorPerSession"
          label="Honor tutor per sesi"
          error={errors.tutorHonorPerSession?.message}
        />

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Field>
              <Switch
                label="Aktif"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              <FieldDescription>
                Jenis sesi nonaktif tidak muncul di formulir pendaftaran. Data
                yang sudah memakainya tidak berubah.
              </FieldDescription>
            </Field>
          )}
        />
      </form>
    </DetailScreen>
  )
}

function MoneyField({
  control,
  name,
  label,
  error,
}: {
  control: ReturnType<typeof useSessionTypeForm>["form"]["control"]
  name: "pricePerSession" | "tutorHonorPerSession"
  label: string
  error?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field>
          <FieldLabel htmlFor={name} required>
            {label}
          </FieldLabel>
          <Input
            id={name}
            ref={field.ref}
            inputMode="numeric"
            autoComplete="off"
            placeholder="Contoh: Rp75.000"
            value={field.value > 0 ? formatRupiah(field.value) : ""}
            onChange={(e) => field.onChange(digitsOnly(e.target.value))}
            onBlur={field.onBlur}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${name}-error` : undefined}
          />
          {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
        </Field>
      )}
    />
  )
}

export { FormJenisSesi }
