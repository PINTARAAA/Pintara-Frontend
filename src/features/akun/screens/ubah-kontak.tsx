import { useQuery } from "@tanstack/react-query"
import { Controller, useWatch } from "react-hook-form"

import {
  DetailScreen,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  PhoneInput,
} from "@/components"
import { tutorAccountQuery, waliAccountQuery } from "@/features/akun/api"
import { useContactForm, type ContactRole } from "@/features/akun/hooks"
import { AddressLocationField } from "@/features/lokasi"
import { formatPhone } from "@/lib/format"
import type { AccountContactInput } from "@/types/akun"

function UbahKontak({ role }: { role: ContactRole }) {
  const wali = useQuery({ ...waliAccountQuery(), enabled: role === "wali" })
  const tutor = useQuery({ ...tutorAccountQuery(), enabled: role === "tutor" })
  const query = role === "wali" ? wali : tutor

  if (query.data) {
    return (
      <ContactForm
        role={role}
        initial={{
          whatsapp: formatPhone(query.data.whatsapp),
          email: query.data.email,
          address: query.data.address,
          lat: query.data.lat ?? undefined,
          lng: query.data.lng ?? undefined,
        }}
        identity={{
          name: query.data.name,
          username: query.data.username,
        }}
      />
    )
  }

  return (
    <DetailScreen title="Ubah Kontak" backLabel="Akun" desktopHeader="page">
      {query.isError ? (
        <DataState
          state="error"
          title="Akun gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState state="loading" loadingLabel="Memuat akun…" />
      )}
    </DetailScreen>
  )
}

function ContactForm({
  role,
  initial,
  identity,
}: {
  role: ContactRole
  initial: AccountContactInput
  identity: { name: string; username: string }
}) {
  const { form, save, submit, goBack } = useContactForm(role, initial)
  const { register, control, formState, setValue } = form
  const { errors } = formState
  const lat = useWatch({ control, name: "lat" })
  const lng = useWatch({ control, name: "lng" })

  return (
    <DetailScreen
      title="Ubah Kontak"
      backLabel="Akun"
      desktopHeader="page"
      desktopWidth="wide"
      desktopActions="none"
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
        aria-label="Formulir ubah kontak"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-l"
      >
        <div className="flex flex-col gap-ns-l lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-x-ns-3xl">
          <div className="flex flex-col gap-ns-l">
            <Field>
              <FieldLabel htmlFor="whatsapp" required>
                No. WhatsApp
              </FieldLabel>
              <PhoneInput
                id="whatsapp"
                aria-invalid={errors.whatsapp ? true : undefined}
                aria-describedby={
                  errors.whatsapp ? "whatsapp-error" : "whatsapp-help"
                }
                {...register("whatsapp")}
              />
              {errors.whatsapp ? (
                <FieldError id="whatsapp-error">
                  {errors.whatsapp.message}
                </FieldError>
              ) : (
                <FieldDescription id="whatsapp-help">
                  Dipakai untuk pengingat dan notifikasi.
                </FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="email" required>
                Email
              </FieldLabel>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nama@email.com"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "email-error" : "email-help"}
                {...register("email")}
              />
              {errors.email ? (
                <FieldError id="email-error">{errors.email.message}</FieldError>
              ) : (
                <FieldDescription id="email-help">
                  Dipakai untuk masuk ke PINTARA. Username Anda tetap sama.
                </FieldDescription>
              )}
            </Field>
            <section
              aria-label="Data yang tidak bisa diubah"
              className="hidden flex-col gap-ns-s rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-subtitle p-ns-l leading-normal lg:flex"
            >
              <h2 className="text-subtitle font-bold text-grayscale-text-title">
                Data yang tidak bisa diubah
              </h2>
              <dl className="flex flex-col gap-ns-s text-subtitle">
                <div className="flex gap-ns-m">
                  <dt className="w-24 shrink-0 text-grayscale-text-caption">
                    Nama
                  </dt>
                  <dd className="font-bold text-grayscale-text-title">
                    {identity.name}
                  </dd>
                </div>
                <div className="flex gap-ns-m">
                  <dt className="w-24 shrink-0 text-grayscale-text-caption">
                    Username
                  </dt>
                  <dd className="font-bold break-all text-grayscale-text-title">
                    {identity.username}
                  </dd>
                </div>
              </dl>
              <p className="text-caption text-grayscale-text-caption">
                Perlu mengubahnya? Hubungi Pengelola LBB.
              </p>
            </section>
          </div>
          <Field>
            <FieldLabel htmlFor="address">
              {role === "tutor" ? "Alamat domisili" : "Alamat"}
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
                  mapClassName="lg:h-80"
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
              <FieldError id="address-error">
                {errors.address.message}
              </FieldError>
            ) : (
              <FieldDescription id="address-help">
                {role === "tutor"
                  ? "Dipakai untuk menghitung jarak ke siswa."
                  : "Opsional."}
              </FieldDescription>
            )}
          </Field>
        </div>
        <p className="text-caption leading-normal text-grayscale-text-caption lg:hidden">
          Perlu mengubah nama? Hubungi Pengelola LBB.
        </p>
        <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-l lg:flex">
          <Button variant="secondary" onClick={() => goBack()}>
            Batal
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </DetailScreen>
  )
}

const UbahKontakWali = () => <UbahKontak role="wali" />
const UbahKontakTutor = () => <UbahKontak role="tutor" />

export { UbahKontak, UbahKontakTutor, UbahKontakWali }
