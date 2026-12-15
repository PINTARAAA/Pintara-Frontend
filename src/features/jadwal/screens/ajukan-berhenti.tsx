import { useQuery } from "@tanstack/react-query"
import { startOfDay } from "date-fns"
import { useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  Button,
  DataState,
  DatePicker,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
  Textarea,
} from "@/components"
import { isNotFoundError, routineQuery } from "@/features/jadwal/api"
import { useStopForm } from "@/features/jadwal/hooks"
import { SummaryItem } from "@/features/jadwal/components"
import { FormGroup } from "@/features/pendaftaran/components"
import { getErrorMessage } from "@/lib/api"
import { formatDateLong, formatTimeSlot } from "@/lib/format"
import type { RoutineDetail } from "@/types/jadwal"
import type { StopRequestType } from "@/types/jadwal-les"
import { WEEKDAYS } from "@/lib/constants"

const REASON_MAX = 500

const TYPE_OPTIONS: { value: StopRequestType; label: string; hint: string }[] =
  [
    {
      value: "berhenti",
      label: "Berhenti les",
      hint: "Les selesai mulai tanggal berlaku. Sesi sesudahnya dibatalkan.",
    },
    {
      value: "cuti",
      label: "Cuti sementara",
      hint: "Les libur dalam rentang tanggal, lalu berjalan lagi seperti biasa.",
    },
  ]

function AjukanBerhenti() {
  const { routineId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(routineQuery(routineId))
  const back = `/wali/jadwal/${routineId}`

  if (query.data) return <StopForm routine={query.data} back={back} />

  return (
    <DetailScreen
      title="Berhenti / Cuti Les"
      backLabel="Detail Jadwal"
      backTo={back}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jadwal…" />
      ) : isNotFoundError(query.error) ? (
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
      )}
    </DetailScreen>
  )
}

function StopForm({ routine, back }: { routine: RoutineDetail; back: string }) {
  const today = startOfDay(new Date())
  const navigate = useNavigate()
  const {
    type,
    setType,
    effectiveFrom,
    setEffectiveFrom,
    until,
    setUntil,
    reason,
    setReason,
    errors,
    clear,
    pending,
    send,
    submit,
    goBack,
  } = useStopForm(routine, back)
  const impact =
    type && effectiveFrom && (type === "berhenti" || until)
      ? type === "berhenti"
        ? `Sesi mulai ${formatDateLong(effectiveFrom)} dibatalkan setelah disetujui.`
        : `Sesi ${formatDateLong(effectiveFrom)} – ${formatDateLong(until!)} dibatalkan setelah disetujui.`
      : null

  return (
    <DetailScreen
      title="Berhenti / Cuti Les"
      backLabel="Detail Jadwal"
      backTo={back}
      desktopHeader="page"
      desktopWidth="wide"
      desktopActions="none"
      surface="default"
      className="gap-ns-2xl lg:gap-ns-l"
      footer={
        <>
          <Button
            variant="secondary"
            className="hidden lg:inline-flex"
            onClick={() => goBack()}
          >
            Batal
          </Button>
          <Button onClick={submit} disabled={send.isPending || !!pending}>
            {send.isPending ? "Mengirim…" : "Kirim Pengajuan"}
          </Button>
        </>
      }
    >
      {pending && (
        <AlertBanner
          status="warning"
          title="Masih ada pengajuan yang menunggu"
          description="Pengajuan berhenti/cuti sebelumnya belum diputuskan Pengelola LBB. Tunggu keputusannya atau hubungi Pengelola LBB."
          action={
            pending.requestId
              ? {
                  label: "Lihat pengajuan",
                  onClick: () =>
                    navigate(`/wali/jadwal/berhenti/${pending.requestId}`),
                }
              : undefined
          }
        />
      )}

      <div className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-ns-xl lg:gap-y-ns-l xl:grid-cols-[minmax(0,1fr)_26rem] xl:gap-x-ns-4xl">
        <aside className="order-first flex flex-col gap-ns-l lg:sticky lg:top-ns-l lg:order-last">
          <dl className="grid gap-ns-m rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m sm:grid-cols-[1fr_1.6fr_1fr] lg:grid-cols-2">
            <SummaryItem label="Siswa">{routine.studentName}</SummaryItem>
            <SummaryItem label="Jadwal" className="lg:order-last lg:col-span-2">
              {routine.subject}, {WEEKDAYS[routine.weekday]} pukul{" "}
              {formatTimeSlot(routine.startTime, routine.durationMinutes)}
            </SummaryItem>
            <SummaryItem label="Tutor">{routine.tutor.name}</SummaryItem>
          </dl>

          <div className="hidden flex-col gap-ns-s lg:flex">
            <h2 className="text-subtitle leading-normal font-bold text-grayscale-text-title">
              Setelah pengajuan dikirim
            </h2>
            <ol className="flex list-decimal flex-col gap-ns-xs pl-ns-l text-subtitle leading-normal text-grayscale-text-caption marker:text-grayscale-text-caption">
              <li>Pengelola LBB meninjau pengajuan dan alasan Anda.</li>
              <li>Les tetap berjalan sampai pengajuan disetujui.</li>
              <li>
                Setelah disetujui, sesi pada tanggal yang diajukan dibatalkan.
              </li>
            </ol>
            {impact && (
              <p className="rounded-(--comp-radius-md) bg-primary-surface-subtitle px-ns-m py-ns-s text-subtitle leading-normal font-bold text-grayscale-text-title">
                {impact}
              </p>
            )}
          </div>
        </aside>

        <form
          noValidate
          aria-label="Formulir berhenti atau cuti les"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="flex flex-col gap-ns-2xl lg:gap-ns-l"
        >
          <FormGroup
            title={<span className="text-subtitle">Jenis pengajuan *</span>}
            aria-describedby={errors.type ? "type-error" : undefined}
            className="lg:pt-ns-l"
          >
            <RadioGroup
              aria-label="Jenis pengajuan"
              value={type}
              onValueChange={(v) => {
                setType(v as StopRequestType)
                clear("type")
                clear("until")
              }}
              className="gap-ns-m lg:grid lg:grid-cols-2"
            >
              {TYPE_OPTIONS.map((option) => (
                <RadioGroupItem
                  key={option.value}
                  value={option.value}
                  aria-invalid={errors.type ? true : undefined}
                  label={
                    <span className="flex flex-col">
                      <span>{option.label}</span>
                      <span className="text-caption text-grayscale-text-caption">
                        {option.hint}
                      </span>
                    </span>
                  }
                />
              ))}
            </RadioGroup>
            {errors.type && (
              <FieldError id="type-error">{errors.type}</FieldError>
            )}
          </FormGroup>

          <div className="grid gap-ns-m lg:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="effectiveFrom" required>
                {type === "cuti" ? "Mulai cuti" : "Berlaku mulai"}
              </FieldLabel>
              <DatePicker
                id="effectiveFrom"
                value={effectiveFrom}
                invalid={!!errors.effectiveFrom}
                onValueChange={(date) => {
                  setEffectiveFrom(date)
                  clear("effectiveFrom")
                }}
                calendarProps={{ disabled: { before: today } }}
              />
              {errors.effectiveFrom && (
                <FieldError>{errors.effectiveFrom}</FieldError>
              )}
            </Field>

            {type === "cuti" && (
              <Field>
                <FieldLabel htmlFor="until" required>
                  Selesai cuti
                </FieldLabel>
                <DatePicker
                  id="until"
                  value={until}
                  invalid={!!errors.until}
                  onValueChange={(date) => {
                    setUntil(date)
                    clear("until")
                  }}
                  calendarProps={{
                    disabled: { before: effectiveFrom ?? today },
                  }}
                />
                {errors.until && <FieldError>{errors.until}</FieldError>}
              </Field>
            )}
          </div>

          {impact && (
            <p className="text-caption leading-normal text-grayscale-text-caption lg:hidden">
              {impact}
            </p>
          )}

          <Field>
            <FieldLabel htmlFor="reason" required>
              Alasan
            </FieldLabel>
            <Textarea
              id="reason"
              value={reason}
              maxLength={REASON_MAX}
              className="lg:min-h-20"
              aria-invalid={errors.reason ? true : undefined}
              placeholder="Contoh: Fokus persiapan ujian sekolah."
              onChange={(e) => {
                setReason(e.target.value)
                clear("reason")
              }}
            />
            {errors.reason ? (
              <FieldError counter={`${reason.length}/${REASON_MAX}`}>
                {errors.reason}
              </FieldError>
            ) : (
              <FieldDescription counter={`${reason.length}/${REASON_MAX}`}>
                Dibaca Pengelola LBB saat meninjau pengajuan.
              </FieldDescription>
            )}
          </Field>

          <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-l lg:flex">
            <Button variant="secondary" onClick={() => goBack()}>
              Batal
            </Button>
            <Button onClick={submit} disabled={send.isPending || !!pending}>
              {send.isPending ? "Mengirim…" : "Kirim Pengajuan"}
            </Button>
          </div>
        </form>
      </div>
    </DetailScreen>
  )
}

export { AjukanBerhenti }
