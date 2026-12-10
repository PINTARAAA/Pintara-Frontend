import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { PlusIcon, Trash2Icon } from "lucide-react"

import {
  Button,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components"
import { tariffsQuery } from "@/features/keuangan/api"
import { useTariffForm } from "@/features/keuangan/hooks"
import { getErrorMessage } from "@/lib/api"
import { formatRupiah } from "@/lib/format"
import type { Tariff } from "@/types/keuangan"
import { LEVEL_GRADES, LEVELS } from "@/lib/constants"
import type { Level } from "@/types/data-master"

const digitsOnly = (value: string) => Number(value.replace(/\D/g, "")) || 0

function TarifSesi() {
  const query = useQuery(tariffsQuery())

  if (query.data) return <TariffForm rates={query.data} />

  return (
    <DetailScreen
      title="Tarif per Sesi"
      backLabel="Laporan Keuangan"
      backTo="/pengelola/laporan-keuangan"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat tarif…" />
      ) : (
        <DataState
          state="error"
          title="Tarif gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      )}
    </DetailScreen>
  )
}

function TariffForm({ rates }: { rates: Tariff[] }) {
  const {
    levelPrices,
    setLevelPrices,
    overrides,
    setOverrides,
    errors,
    clearError,
    subjectOptions,
    validate,
    save,
    goBack,
  } = useTariffForm(rates)

  const missing = LEVELS.filter((level) => levelPrices[level] <= 0)

  return (
    <DetailScreen
      title="Tarif per Sesi"
      backLabel="Laporan Keuangan"
      backTo="/pengelola/laporan-keuangan"
      desktopHeader="page"
      desktopDescription="Harga satu sesi les yang ditagihkan ke wali"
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
          <Button
            onClick={() => validate() && save.mutate()}
            disabled={save.isPending}
          >
            {save.isPending ? "Menyimpan…" : "Simpan Tarif"}
          </Button>
        </>
      }
    >
      <Section
        title="Tarif per jenjang"
        description={
          missing.length > 0
            ? `Siswa ${missing.join(", ")} belum bisa ditagih sampai tarifnya diisi${overrides.some((o) => missing.includes(o.level)) ? ", kecuali untuk mapel yang punya tarif khusus" : ""}.`
            : "Berlaku untuk semua mata pelajaran di jenjang itu."
        }
      >
        {LEVELS.map((level) => (
          <Field key={level}>
            <FieldLabel htmlFor={`rate-${level}`}>
              {level} ({LEVEL_GRADES[level]})
            </FieldLabel>
            <RupiahInput
              id={`rate-${level}`}
              value={levelPrices[level]}
              invalid={Boolean(errors[level])}
              describedBy={errors[level] ? `rate-${level}-error` : undefined}
              onChange={(price) => {
                setLevelPrices((prev) => ({ ...prev, [level]: price }))
                clearError(level)
              }}
            />
            {errors[level] && (
              <FieldError id={`rate-${level}-error`}>
                {errors[level]}
              </FieldError>
            )}
          </Field>
        ))}
      </Section>

      <Section
        title="Tarif khusus mata pelajaran"
        description="Opsional. Menggantikan tarif jenjang untuk satu mata pelajaran, mis. Fisika SMA."
      >
        {overrides.map((o, index) => (
          <div
            key={o.key}
            className="flex flex-col gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default p-ns-l"
          >
            <div className="flex items-center justify-between gap-ns-m">
              <p className="text-subtitle leading-normal font-bold text-grayscale-text-title">
                {o.saved
                  ? `${o.subject} ${o.level}`
                  : `Tarif khusus ${index + 1}`}
              </p>
              {!o.saved && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Hapus tarif khusus ${index + 1}`}
                  className="-my-ns-s -mr-ns-s"
                  onClick={() =>
                    setOverrides((prev) => prev.filter((p) => p.key !== o.key))
                  }
                >
                  <Trash2Icon />
                </Button>
              )}
            </div>
            {!o.saved && (
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-ns-m">
                <Field>
                  <FieldLabel htmlFor={`${o.key}-level`} required>
                    Jenjang
                  </FieldLabel>
                  <Select
                    value={o.level}
                    onValueChange={(v) => {
                      if (!v) return
                      setOverrides((prev) =>
                        prev.map((p) =>
                          p.key === o.key ? { ...p, level: v as Level } : p
                        )
                      )
                      clearError(`${o.key}-subject`)
                    }}
                  >
                    <SelectTrigger id={`${o.key}-level`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup className="p-0">
                        {LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${o.key}-subject`} required>
                    Mata pelajaran
                  </FieldLabel>
                  <Select
                    value={o.subject || null}
                    onValueChange={(v) => {
                      setOverrides((prev) =>
                        prev.map((p) =>
                          p.key === o.key
                            ? { ...p, subject: (v as string | null) ?? "" }
                            : p
                        )
                      )
                      clearError(`${o.key}-subject`)
                    }}
                  >
                    <SelectTrigger
                      id={`${o.key}-subject`}
                      aria-invalid={
                        errors[`${o.key}-subject`] ? true : undefined
                      }
                      aria-describedby={
                        errors[`${o.key}-subject`]
                          ? `${o.key}-subject-error`
                          : undefined
                      }
                    >
                      <SelectValue placeholder="Pilih" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup className="p-0">
                        {subjectOptions.map((subject) => (
                          <SelectItem key={subject} value={subject}>
                            {subject}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {errors[`${o.key}-subject`] && (
                    <FieldError id={`${o.key}-subject-error`}>
                      {errors[`${o.key}-subject`]}
                    </FieldError>
                  )}
                </Field>
              </div>
            )}
            <Field>
              <FieldLabel htmlFor={`${o.key}-price`} required>
                Tarif per sesi
              </FieldLabel>
              <RupiahInput
                id={`${o.key}-price`}
                value={o.price}
                invalid={Boolean(errors[`${o.key}-price`])}
                describedBy={
                  errors[`${o.key}-price`] ? `${o.key}-price-error` : undefined
                }
                onChange={(price) => {
                  setOverrides((prev) =>
                    prev.map((p) => (p.key === o.key ? { ...p, price } : p))
                  )
                  clearError(`${o.key}-price`)
                }}
              />
              {errors[`${o.key}-price`] && (
                <FieldError id={`${o.key}-price-error`}>
                  {errors[`${o.key}-price`]}
                </FieldError>
              )}
            </Field>
          </div>
        ))}
        <Button
          variant="secondary"
          className="self-start"
          onClick={() =>
            setOverrides((prev) => [
              ...prev,
              {
                key: `new-${Date.now()}`,
                level: "SMA",
                subject: "",
                price: 0,
                saved: false,
              },
            ])
          }
        >
          <PlusIcon />
          Tambah tarif khusus
        </Button>
        {overrides.some((o) => o.saved) && (
          <FieldDescription>
            Tarif yang sudah tersimpan bisa diubah nominalnya, tetapi belum bisa
            dihapus.
          </FieldDescription>
        )}
      </Section>
    </DetailScreen>
  )
}

function RupiahInput({
  id,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  id: string
  value: number
  invalid: boolean
  describedBy?: string
  onChange: (value: number) => void
}) {
  return (
    <Input
      id={id}
      inputMode="numeric"
      autoComplete="off"
      placeholder="Contoh: Rp60.000"
      value={value > 0 ? formatRupiah(value) : ""}
      onChange={(e) => onChange(digitsOnly(e.target.value))}
      aria-invalid={invalid ? true : undefined}
      aria-describedby={describedBy}
    />
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-ns-l">
      <div className="flex flex-col gap-ns-2xs leading-normal">
        <h2 className="text-body font-bold text-grayscale-text-title">
          {title}
        </h2>
        <p className="text-caption text-grayscale-text-caption">
          {description}
        </p>
      </div>
      {children}
    </section>
  )
}

export { TarifSesi }
