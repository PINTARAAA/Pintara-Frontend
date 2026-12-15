import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Controller } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  AlertBanner,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  TimePicker,
} from "@/components"
import {
  isNotFoundError,
  routineQuery,
  submitScheduleChange,
} from "@/features/jadwal/api"
import { useChangeForm } from "@/features/jadwal/hooks"
import { CHANGE_REASONS } from "@/features/jadwal/lib"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import type { ChangeRequest, RoutineDetail } from "@/types/jadwal"
import {
  ChangeProgressCard,
  ChangeSummaryCard,
} from "@/features/jadwal/components"
import {
  CHANGE_DAY_OPTIONS,
  REASON_MAX,
  type ScheduleChangeInput,
} from "@/features/jadwal/schemas"
import { FormGroup } from "@/features/pendaftaran/components"
import { formatTimeSlot } from "@/lib/format"

function AjukanPerubahan() {
  const { routineId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(routineQuery(routineId))
  const [sent, setSent] = React.useState<ChangeRequest | null>(null)

  if (sent) {
    return (
      <ResultScreen
        title="Pengajuan terkirim"
        description={`Pengelola LBB meninjau dulu, lalu ${sent.tutor.shortName} mengonfirmasi di aplikasi. Anda akan dikabari hasilnya.`}
        align="top"
        footerVariant="bar"
        pageTitle="Ajukan Perubahan"
        pageBack={{
          label: "Jadwal Les",
          onClick: () =>
            navigate(`/wali/jadwal?siswa=${sent.studentId}`, { replace: true }),
        }}
        pageWidth="wide"
        footer={
          <Button
            onClick={() =>
              navigate(`/wali/jadwal?siswa=${sent.studentId}`, {
                replace: true,
              })
            }
          >
            Kembali ke Jadwal
          </Button>
        }
      >
        <div className="flex w-full flex-col gap-ns-2xl lg:grid lg:grid-cols-2">
          <ChangeSummaryCard request={sent} />
          <ChangeProgressCard request={sent} viewer="wali" />
        </div>
      </ResultScreen>
    )
  }

  if (query.isPending || query.isError || query.data.pendingRequest) {
    return (
      <DetailScreen
        title="Ajukan Perubahan"
        desktopHeader="page"
        backLabel="Detail Jadwal"
        desktopWidth="wide"
      >
        {query.isPending ? (
          <DataState state="loading" loadingLabel="Memuat jadwal…" />
        ) : query.isError ? (
          isNotFoundError(query.error) ? (
            <DataState
              state="empty"
              title="Jadwal tidak ditemukan"
              description="Jadwal ini mungkin sudah tidak berlaku."
              action={{
                label: "Kembali ke Jadwal",
                onClick: () => navigate("/wali/jadwal", { replace: true }),
              }}
            />
          ) : (
            <DataState
              state="error"
              title="Jadwal gagal dimuat"
              description={getErrorMessage(query.error)}
              action={{ label: "Coba lagi", onClick: () => query.refetch() }}
            />
          )
        ) : (
          <DataState
            state="empty"
            title="Pengajuan sudah ada"
            description="Jadwal ini sudah memiliki pengajuan perubahan yang sedang diproses."
            action={{
              label: "Lihat Pengajuan",
              onClick: () =>
                navigate(
                  `/wali/jadwal/pengajuan/${query.data.pendingRequest?.id}`,
                  { replace: true }
                ),
            }}
          />
        )}
      </DetailScreen>
    )
  }

  return <ChangeForm routine={query.data} onSent={setSent} />
}

const FORM_FIELDS = ["scope", "day", "startTime", "reason"] as const

export type ChangeFormRoutine = Pick<
  RoutineDetail,
  "id" | "subject" | "weekday" | "startTime" | "durationMinutes" | "nextSession"
>

export function ChangeForm({
  routine,
  onSent,
  audience = "wali",
  submitChange = submitScheduleChange,
  backLabel = "Detail Jadwal",
}: {
  routine: ChangeFormRoutine
  onSent: (request: ChangeRequest) => void
  audience?: "wali" | "tutor"
  submitChange?: (
    routineId: string,
    values: ScheduleChangeInput
  ) => Promise<ChangeRequest>
  backLabel?: string
}) {
  const otherParty = audience === "wali" ? "tutor" : "wali"
  const quickReasons: readonly string[] = CHANGE_REASONS[audience]
  const goBack = useGoBack()
  const {
    form,
    startTime,
    reason,
    submit,
    attempted,
    handleSubmit,
    currentDay,
  } = useChangeForm({ routine, audience, submitChange, onSent })
  const { errors } = form.formState

  const next = routine.nextSession
  const following = new Date(next.getTime() + 7 * 86_400_000)
  const scopeOptions =
    audience === "tutor"
      ? [
          { value: "sekali", label: "Satu sesi terdekat saja" },
          { value: "seterusnya", label: "Seterusnya" },
        ]
      : [
          {
            value: "sekali",
            label: `Sesi ${currentDay}, ${format(next, "d MMM", { locale: localeId })} saja`,
          },
          {
            value: "seterusnya",
            label: `Seterusnya, mulai ${format(following, "d MMM yyyy", { locale: localeId })}`,
          },
        ]

  const missing = FORM_FIELDS.filter((name) => errors[name])
  const bannerDescription =
    missing.length === 1 && missing[0] === "reason"
      ? "Isi alasan perubahan agar Pengelola LBB bisa menindaklanjuti."
      : `Lengkapi ${missing.length} data wajib agar Pengelola LBB bisa menindaklanjuti.`

  const touch = (name: keyof ScheduleChangeInput) => () => form.trigger(name)

  return (
    <DetailScreen
      title="Ajukan Perubahan"
      surface="default"
      desktopHeader="page"
      backLabel={backLabel}
      desktopWidth="wide"
      desktopActions="none"
      className="gap-ns-2xl lg:pt-ns-3xl"
      footer={
        <Button onClick={handleSubmit} disabled={submit.isPending}>
          {submit.isPending ? "Mengirim…" : "Kirim Pengajuan"}
        </Button>
      }
    >
      <div className="contents lg:grid lg:items-start lg:gap-ns-2xl wide:grid-cols-[minmax(0,1fr)_21.25rem] wide:grid-rows-[auto_1fr] wide:gap-x-ns-4xl">
        <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal wide:col-start-2 wide:row-start-1">
          <p className="text-caption text-grayscale-text-caption">
            Jadwal saat ini
          </p>
          <p className="text-subtitle font-bold text-grayscale-text-title">
            {routine.subject}
          </p>
          <p className="text-subtitle text-grayscale-text-subtitle">
            {currentDay},{" "}
            {formatTimeSlot(routine.startTime, routine.durationMinutes)}
          </p>
        </div>

        <form
          noValidate
          aria-label="Formulir pengajuan perubahan jadwal"
          onSubmit={(e) => e.preventDefault()}
          className="contents lg:flex lg:flex-col lg:gap-ns-2xl wide:col-start-1 wide:row-span-2 wide:row-start-1"
        >
          {attempted && missing.length > 0 && (
            <AlertBanner
              status="error"
              title="Pengajuan belum lengkap"
              description={bannerDescription}
            />
          )}

          <FormGroup
            title="Berlaku untuk *"
            className="gap-ns-m lg:border-t-0 lg:pt-0"
          >
            <Controller
              control={form.control}
              name="scope"
              render={({ field }) => (
                <RadioGroup
                  aria-label="Berlaku untuk"
                  aria-describedby={errors.scope ? "scope-error" : undefined}
                  value={field.value || null}
                  onValueChange={(v) => {
                    field.onChange(v as string)
                    void touch("scope")()
                  }}
                  className="gap-ns-m lg:grid-cols-2 lg:gap-ns-2xl"
                >
                  {scopeOptions.map((option, i) => (
                    <RadioGroupItem
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      ref={i === 0 ? field.ref : undefined}
                      aria-invalid={errors.scope ? true : undefined}
                    />
                  ))}
                </RadioGroup>
              )}
            />
            {errors.scope && (
              <FieldError id="scope-error">{errors.scope.message}</FieldError>
            )}
          </FormGroup>

          <FormGroup
            title="Jadwal alternatif *"
            className="gap-ns-m lg:border-t-0 lg:pt-0"
          >
            <div className="grid grid-cols-2 gap-ns-m">
              <Field>
                <FieldLabel htmlFor="day">Hari</FieldLabel>
                <Controller
                  control={form.control}
                  name="day"
                  render={({ field }) => (
                    <Select
                      value={field.value || null}
                      onValueChange={(v) => {
                        field.onChange((v as string | null) ?? "")
                        void touch("day")()
                      }}
                    >
                      <SelectTrigger
                        id="day"
                        ref={field.ref}
                        aria-invalid={errors.day ? true : undefined}
                        aria-describedby={errors.day ? "day-error" : undefined}
                      >
                        <SelectValue placeholder="Pilih hari" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup className="p-0">
                          {CHANGE_DAY_OPTIONS.map((day) => (
                            <SelectItem key={day} value={day}>
                              {day}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="startTime">Jam mulai</FieldLabel>
                <Controller
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <TimePicker
                      id="startTime"
                      start="07.00"
                      end="20.00"
                      value={field.value || null}
                      onValueChange={(v) => {
                        field.onChange(v ?? "")
                        void touch("startTime")()
                        if (form.getFieldState("day").isTouched)
                          void touch("day")()
                      }}
                      invalid={!!errors.startTime}
                    />
                  )}
                />
              </Field>
            </div>
            {errors.day || errors.startTime ? (
              <FieldError id="day-error">
                {errors.day?.message ?? errors.startTime?.message}
              </FieldError>
            ) : (
              <FieldDescription>
                Durasi tetap {routine.durationMinutes} menit (
                {startTime
                  ? formatTimeSlot(startTime, routine.durationMinutes)
                  : "-"}
                ).
              </FieldDescription>
            )}
          </FormGroup>

          <Field>
            <FieldLabel htmlFor="reason" required>
              Alasan perubahan
            </FieldLabel>
            {quickReasons.length > 0 && (
              <div
                role="group"
                aria-label="Pilihan alasan cepat"
                className="flex flex-wrap gap-ns-xs"
              >
                {quickReasons.map((text) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => {
                      const current = reason.trim()
                      form.setValue(
                        "reason",
                        current ? `${current}. ${text}` : text,
                        { shouldDirty: true, shouldValidate: true }
                      )
                    }}
                    className="rounded-full border border-grayscale-border-default bg-grayscale-surface-default px-ns-m py-ns-2xs text-caption leading-normal text-grayscale-text-body transition-colors hover:bg-primary-surface-subtitle"
                  >
                    {text}
                  </button>
                ))}
              </div>
            )}
            <Textarea
              id="reason"
              maxLength={REASON_MAX}
              placeholder={
                audience === "wali"
                  ? `Contoh: ada kegiatan sekolah di hari ${currentDay}`
                  : `Contoh: ada jadwal kuliah di hari ${currentDay}`
              }
              aria-invalid={errors.reason ? true : undefined}
              aria-describedby={errors.reason ? "reason-error" : undefined}
              {...form.register("reason")}
            />
            {errors.reason ? (
              <FieldError
                id="reason-error"
                counter={`${reason.length}/${REASON_MAX}`}
              >
                {errors.reason.message}
              </FieldError>
            ) : (
              <FieldDescription counter={`${reason.length}/${REASON_MAX}`}>
                Dibaca Pengelola LBB dan {otherParty}.
              </FieldDescription>
            )}
          </Field>

          <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-2xl lg:flex">
            <Button variant="secondary" onClick={() => goBack()}>
              Batal
            </Button>
            <Button onClick={handleSubmit} disabled={submit.isPending}>
              {submit.isPending ? "Mengirim…" : "Kirim Pengajuan"}
            </Button>
          </div>
        </form>

        <AlertBanner
          className="wide:col-start-2 wide:row-start-2"
          status="info"
          title="Belum langsung berlaku"
          description={`Jadwal lama tetap berjalan sampai Pengelola LBB dan ${otherParty} menyetujui perubahan.`}
        />
      </div>
    </DetailScreen>
  )
}

export { AjukanPerubahan }
