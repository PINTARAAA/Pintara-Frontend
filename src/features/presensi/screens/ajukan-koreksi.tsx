import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  RadioGroup,
  RadioGroupItem,
  Textarea,
  TimePicker,
  toast,
} from "@/components"
import { FormGroup } from "@/features/pendaftaran/components"
import {
  isNotFoundError,
  presensiConflictMessage,
  submitCorrection,
  tutorSessionQuery,
} from "@/features/presensi/api"
import { formatLongDate, sessionTitle } from "@/features/presensi/lib"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError } from "@/lib/api"
import { formatTimeRange } from "@/lib/format"
import type {
  AttendanceRecord,
  CorrectionChanges,
  TutorSession,
} from "@/types/presensi"

/*
 * T3 · Ajukan Koreksi Presensi (temuan #46) ·
 * `/tutor/presensi/status/:sessionId/koreksi`.
 *
 * Isian berisi data presensi saat ini; tutor mengubah yang keliru dan
 * menulis alasan. Hanya field yang berubah yang dikirim (BE menolak bila
 * tidak ada perubahan). Pengelola LBB memutuskan; bila disetujui, wali
 * memvalidasi ulang. Tidak bisa diajukan setelah presensi final atau saat
 * masih ada pengajuan yang menunggu.
 */
const TEXT_MAX = 500
const GROUP = "gap-ns-m"

type Errors = Partial<Record<"time" | "topic" | "cancelReason" | "reason" | "changes", string>>

function AjukanKoreksi() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorSessionQuery(sessionId))
  const session = query.data
  const record = session?.record
  const blocked = !record
    ? "Presensi sesi ini belum diisi."
    : record.finalAt
      ? "Presensi sudah final dan tidak bisa dikoreksi lagi."
      : record.correction?.status === "menunggu"
        ? "Pengajuan koreksi sebelumnya masih menunggu keputusan Pengelola LBB."
        : null

  if (session && record && !blocked) {
    return <CorrectionForm session={session} record={record} />
  }

  return (
    <DetailScreen
      title="Ajukan Koreksi"
      desktopHeader="page"
      backLabel="Detail Presensi"
      backTo={`/tutor/presensi/status/${sessionId}`}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat presensi…" />
      ) : query.isError ? (
        <DataState
          state={isNotFoundError(query.error) ? "empty" : "error"}
          title={
            isNotFoundError(query.error)
              ? "Presensi tidak ditemukan"
              : "Presensi gagal dimuat"
          }
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title="Koreksi tidak bisa diajukan"
          description={blocked ?? undefined}
          action={{
            label: "Kembali ke Detail Presensi",
            onClick: () =>
              navigate(`/tutor/presensi/status/${sessionId}`, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function CorrectionForm({
  session,
  record,
}: {
  session: TutorSession
  record: AttendanceRecord
}) {
  const goBack = useGoBack(`/tutor/presensi/status/${session.id}`)
  const queryClient = useQueryClient()

  const [held, setHeld] = React.useState<"ya" | "tidak">(record.held ? "ya" : "tidak")
  const [start, setStart] = React.useState(record.actualStart ?? "")
  const [end, setEnd] = React.useState(record.actualEnd ?? "")
  const [present, setPresent] = React.useState<"hadir" | "tidak">(
    record.studentPresent === false ? "tidak" : "hadir"
  )
  const [topic, setTopic] = React.useState(record.topic ?? "")
  const [notes, setNotes] = React.useState(record.notes ?? "")
  const [cancelReason, setCancelReason] = React.useState(record.cancelReason ?? "")
  const [reason, setReason] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})

  /* Hanya field yang berbeda dari presensi saat ini */
  const changes = (): CorrectionChanges => {
    const next: CorrectionChanges = {}
    const isHeld = held === "ya"
    if (isHeld !== record.held) next.held = isHeld
    if (isHeld) {
      if (start !== (record.actualStart ?? "")) next.actualStart = start
      if (end !== (record.actualEnd ?? "")) next.actualEnd = end
      const isPresent = present === "hadir"
      if (isPresent !== record.studentPresent) next.studentPresent = isPresent
      if (topic.trim() !== (record.topic ?? "")) next.topic = topic.trim()
      if (notes.trim() !== (record.notes ?? "")) next.notes = notes.trim()
    } else if (cancelReason.trim() !== (record.cancelReason ?? "")) {
      next.cancelReason = cancelReason.trim()
    }
    return next
  }

  const validate = (diff: CorrectionChanges): Errors => {
    const next: Errors = {}
    if (held === "ya") {
      if (!start || !end) next.time = "Pilih jam mulai dan selesai."
      else if (end <= start) next.time = "Jam selesai harus setelah jam mulai."
      if (!topic.trim()) next.topic = "Materi pembelajaran wajib diisi."
    } else if (!cancelReason.trim()) {
      next.cancelReason = "Alasan tidak terlaksana wajib diisi."
    }
    if (!reason.trim()) next.reason = "Tuliskan alasan koreksi untuk Pengelola LBB."
    if (Object.keys(diff).length === 0) {
      next.changes = "Belum ada data yang diubah. Ubah isian yang keliru terlebih dahulu."
    }
    return next
  }

  const submit = useMutation({
    mutationFn: (diff: CorrectionChanges) =>
      submitCorrection(session.id, { changes: diff, reason }),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorSessionQuery(session.id).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: ["presensi"] })
      toast.success("Pengajuan koreksi terkirim", {
        description: "Pengelola LBB akan meninjau dan memberi kabar lewat notifikasi.",
      })
      goBack()
    },
    onError: (error) => {
      const conflict = presensiConflictMessage(error)
      if (conflict) {
        void queryClient.invalidateQueries({ queryKey: ["presensi", "sesi", session.id] })
        toast.warning("Koreksi tidak bisa diajukan", { description: conflict })
        return
      }
      if (isApiError(error) && error.fieldErrors.changes) {
        setErrors({ changes: error.fieldErrors.changes })
        return
      }
      toast.error("Pengajuan koreksi gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const handleSubmit = () => {
    const diff = changes()
    const next = validate(diff)
    setErrors(next)
    if (Object.keys(next).length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    submit.mutate(diff)
  }

  const clear = (key: keyof Errors) =>
    setErrors((prev) => {
      if (!prev[key] && !prev.changes) return prev
      const next = { ...prev }
      delete next[key]
      delete next.changes
      return next
    })

  return (
    <DetailScreen
      title="Ajukan Koreksi"
      surface="default"
      className="gap-ns-2xl"
      desktopHeader="page"
      backLabel="Detail Presensi"
      backTo={`/tutor/presensi/status/${session.id}`}
      desktopWidth="form"
      footer={
        <>
          <Button
            variant="secondary"
            className="hidden lg:inline-flex"
            onClick={() => goBack()}
          >
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={submit.isPending}>
            {submit.isPending ? "Mengirim…" : "Kirim Pengajuan"}
          </Button>
        </>
      }
    >
      {errors.changes && (
        <AlertBanner status="error" title="Belum ada perubahan" description={errors.changes} />
      )}

      <div className="gap-ns-2xs bg-grayscale-surface-subtitle px-ns-l py-ns-m flex flex-col rounded-(--comp-radius-md) leading-normal">
        <p className="text-subtitle text-grayscale-text-title font-bold">
          {sessionTitle(session)}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {formatLongDate(session.start)} · Jadwal{" "}
          {formatTimeRange(session.start, session.end)}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir koreksi presensi"
        onSubmit={(e) => e.preventDefault()}
        className="gap-ns-2xl flex flex-col"
      >
        <FormGroup title="Status sesi *" className={GROUP}>
          <RadioGroup
            aria-label="Status sesi"
            value={held}
            onValueChange={(v) => {
              setHeld(v as typeof held)
              setErrors({})
            }}
            className="gap-ns-m lg:grid-cols-2"
          >
            <RadioGroupItem value="ya" label="Terlaksana" />
            <RadioGroupItem value="tidak" label="Tidak terlaksana" />
          </RadioGroup>
        </FormGroup>

        {held === "ya" ? (
          <>
            <FormGroup title="Waktu pelaksanaan *" className={GROUP}>
              <div className="gap-ns-m grid grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="start">Mulai</FieldLabel>
                  <TimePicker
                    id="start"
                    start="06.00"
                    end="21.00"
                    value={start || null}
                    invalid={!!errors.time}
                    onValueChange={(v) => {
                      setStart(v ?? "")
                      clear("time")
                    }}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="end">Selesai</FieldLabel>
                  <TimePicker
                    id="end"
                    start="06.00"
                    end="22.00"
                    value={end || null}
                    invalid={!!errors.time}
                    onValueChange={(v) => {
                      setEnd(v ?? "")
                      clear("time")
                    }}
                  />
                </Field>
              </div>
              {errors.time && <FieldError>{errors.time}</FieldError>}
            </FormGroup>

            <FormGroup title="Kehadiran siswa *" className={GROUP}>
              <RadioGroup
                aria-label="Kehadiran siswa"
                value={present}
                onValueChange={(v) => {
                  setPresent(v as typeof present)
                  clear("changes")
                }}
                className="gap-ns-m lg:grid-cols-2"
              >
                <RadioGroupItem value="hadir" label="Hadir" />
                <RadioGroupItem value="tidak" label="Tidak hadir" />
              </RadioGroup>
            </FormGroup>

            <Field>
              <FieldLabel htmlFor="topic" required>
                Materi pembelajaran
              </FieldLabel>
              <Input
                id="topic"
                value={topic}
                aria-invalid={errors.topic ? true : undefined}
                aria-describedby={errors.topic ? "topic-error" : undefined}
                onChange={(e) => {
                  setTopic(e.target.value)
                  clear("topic")
                }}
              />
              {errors.topic && <FieldError id="topic-error">{errors.topic}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="notes">Catatan</FieldLabel>
              <Textarea
                id="notes"
                value={notes}
                maxLength={TEXT_MAX}
                onChange={(e) => {
                  setNotes(e.target.value)
                  clear("changes")
                }}
              />
              <FieldDescription counter={`${notes.length}/${TEXT_MAX}`}>
                Opsional.
              </FieldDescription>
            </Field>
          </>
        ) : (
          <Field>
            <FieldLabel htmlFor="cancelReason" required>
              Alasan tidak terlaksana
            </FieldLabel>
            <Textarea
              id="cancelReason"
              value={cancelReason}
              maxLength={TEXT_MAX}
              aria-invalid={errors.cancelReason ? true : undefined}
              onChange={(e) => {
                setCancelReason(e.target.value)
                clear("cancelReason")
              }}
            />
            {errors.cancelReason && <FieldError>{errors.cancelReason}</FieldError>}
          </Field>
        )}

        <Field>
          <FieldLabel htmlFor="reason" required>
            Alasan koreksi
          </FieldLabel>
          <Textarea
            id="reason"
            value={reason}
            maxLength={TEXT_MAX}
            placeholder="Contoh: Jam selesai salah ketik, sesi berakhir 17.30."
            aria-invalid={errors.reason ? true : undefined}
            aria-describedby={errors.reason ? "reason-error" : "reason-help"}
            onChange={(e) => {
              setReason(e.target.value)
              setErrors((prev) => {
                const next = { ...prev }
                delete next.reason
                return next
              })
            }}
          />
          {errors.reason ? (
            <FieldError id="reason-error" counter={`${reason.length}/${TEXT_MAX}`}>
              {errors.reason}
            </FieldError>
          ) : (
            <FieldDescription id="reason-help" counter={`${reason.length}/${TEXT_MAX}`}>
              Dibaca Pengelola LBB saat meninjau pengajuan.
            </FieldDescription>
          )}
        </Field>

        <p className="text-caption text-grayscale-text-caption leading-normal">
          Bila disetujui, wali akan memvalidasi ulang presensi ini.
        </p>
      </form>
    </DetailScreen>
  )
}

export { AjukanKoreksi }
