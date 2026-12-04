import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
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
  toast,
} from "@/components"
import {
  isNotFoundError,
  isRoutineInactiveError,
  isStopRequestPendingError,
  routineQuery,
  submitStopRequest,
} from "@/features/jadwal/api"
import { FormGroup, SummaryRow } from "@/features/pendaftaran/components"
import { useGoBack } from "@/hooks"
import { formatTimeSlot, WEEKDAYS } from "@/lib/data/jadwal"
import { getErrorMessage, isApiError } from "@/lib/api"
import { formatDateLong } from "@/lib/format"
import type { RoutineDetail } from "@/types/jadwal"
import type { StopRequestType } from "@/types/jadwal-les"

/*
 * W4 · Berhenti / Cuti Les (temuan #49) · `/wali/jadwal/:routineId/berhenti`.
 *
 * Dibuka dari Detail Jadwal. Wali memilih berhenti (les selesai mulai
 * tanggal berlaku) atau cuti (les libur sementara, wajib tanggal selesai),
 * lalu menulis alasan. Pengajuan masuk ke Pengelola LBB; jadwal tetap
 * berjalan sampai disetujui. Satu pengajuan menunggu per pasangan les.
 */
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

type Errors = Partial<
  Record<"type" | "effectiveFrom" | "until" | "reason", string>
>

function StopForm({ routine, back }: { routine: RoutineDetail; back: string }) {
  const goBack = useGoBack(back)
  const queryClient = useQueryClient()
  const today = startOfDay(new Date())

  const [type, setType] = React.useState<StopRequestType | null>(null)
  const [effectiveFrom, setEffectiveFrom] = React.useState<Date | null>(null)
  const [until, setUntil] = React.useState<Date | null>(null)
  const [reason, setReason] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})
  /* 409 request_pending: banner (+ tautan ke pengajuan itu) dan kunci tombol kirim */
  const [pending, setPending] = React.useState<{ requestId?: string } | null>(
    null,
  )
  const navigate = useNavigate()

  const clear = (field: keyof Errors) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }))

  const send = useMutation({
    mutationFn: () =>
      submitStopRequest(routine.id, {
        type: type!,
        effectiveFrom: effectiveFrom!,
        until,
        reason,
      }),
    networkMode: "always",
    onSuccess: (request) => {
      void queryClient.invalidateQueries({ queryKey: ["jadwal"] })
      toast.success(
        request.type === "berhenti"
          ? "Pengajuan berhenti terkirim"
          : "Pengajuan cuti terkirim",
        {
          description:
            "Pengelola LBB akan meninjaunya. Jadwal tetap berjalan sampai disetujui.",
        },
      )
      goBack()
    },
    onError: (error) => {
      if (isStopRequestPendingError(error)) {
        const details = isApiError(error)
          ? (error.details as { requestId?: string } | undefined)
          : undefined
        setPending({ requestId: details?.requestId })
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      if (isRoutineInactiveError(error)) {
        void queryClient.invalidateQueries({ queryKey: ["jadwal"] })
        toast.warning("Jadwal sudah tidak aktif", {
          description: "Les ini sudah selesai, jadi tidak perlu diajukan lagi.",
        })
        goBack()
        return
      }
      if (isApiError(error) && error.hasFieldErrors) {
        const next: Errors = {}
        for (const field of ["effectiveFrom", "until", "reason"] as const) {
          if (error.fieldErrors[field]) next[field] = error.fieldErrors[field]
        }
        setErrors(next)
        return
      }
      toast.error("Pengajuan gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = () => {
    const next: Errors = {}
    if (!type) next.type = "Pilih berhenti atau cuti."
    if (!effectiveFrom) {
      next.effectiveFrom =
        type === "cuti" ? "Pilih tanggal mulai cuti." : "Pilih tanggal berlaku."
    }
    if (type === "cuti") {
      if (!until) next.until = "Pilih tanggal selesai cuti."
      else if (effectiveFrom && until < effectiveFrom) {
        next.until = "Tanggal selesai harus setelah tanggal mulai."
      }
    }
    if (!reason.trim()) next.reason = "Tulis alasan pengajuan."
    setErrors(next)
    if (Object.keys(next).length === 0) send.mutate()
  }

  return (
    <DetailScreen
      title="Berhenti / Cuti Les"
      backLabel="Detail Jadwal"
      backTo={back}
      desktopHeader="page"
      desktopWidth="form"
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

      <dl className="gap-ns-m bg-grayscale-surface-subtitle px-ns-l py-ns-m flex flex-col rounded-(--comp-radius-md)">
        <SummaryRow label="Siswa">{routine.studentName}</SummaryRow>
        <SummaryRow label="Jadwal">
          {routine.subject} · {WEEKDAYS[routine.weekday]},{" "}
          {formatTimeSlot(routine.startTime, routine.durationMinutes)}
        </SummaryRow>
        <SummaryRow label="Tutor">{routine.tutor.name}</SummaryRow>
      </dl>

      <form
        noValidate
        aria-label="Formulir berhenti atau cuti les"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="gap-ns-2xl flex flex-col"
      >
        <FormGroup
          title={<span className="text-subtitle">Jenis pengajuan *</span>}
          aria-describedby={errors.type ? "type-error" : undefined}
        >
          <RadioGroup
            aria-label="Jenis pengajuan"
            value={type}
            onValueChange={(v) => {
              setType(v as StopRequestType)
              clear("type")
              clear("until")
            }}
            className="gap-ns-m"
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

        <div className="gap-ns-m grid lg:grid-cols-2">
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

        {type && effectiveFrom && (type === "berhenti" || until) && (
          <p className="text-caption text-grayscale-text-caption leading-normal">
            {type === "berhenti"
              ? `Sesi mulai ${formatDateLong(effectiveFrom)} dibatalkan setelah disetujui.`
              : `Sesi ${formatDateLong(effectiveFrom)} – ${formatDateLong(until!)} dibatalkan setelah disetujui.`}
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
      </form>
    </DetailScreen>
  )
}

export { AjukanBerhenti }
