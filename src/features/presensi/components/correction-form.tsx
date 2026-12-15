import {
  AlertBanner,
  Button,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  RadioGroup,
  RadioGroupItem,
  Textarea,
  TimePicker,
} from "@/components"
import { FormGroup } from "@/features/pendaftaran/components"
import { useCorrectionForm } from "@/features/presensi/hooks"
import { CORRECTION_REASONS, formatLongDate } from "@/features/presensi/lib"
import { formatTimeRange } from "@/lib/format"
import type { AttendanceRecord, TutorSession } from "@/types/presensi"

const TEXT_MAX = 500
const GROUP = "gap-ns-m lg:border-t-0 lg:pt-0"

function CorrectionForm({
  session,
  record,
}: {
  session: TutorSession
  record: AttendanceRecord
}) {
  const form = useCorrectionForm(session, record)
  const { values, errors } = form
  const title = `${session.subject}, ${session.student.name}`
  const description = `${formatLongDate(session.start)}, jadwal ${formatTimeRange(session.start, session.end)}`

  return (
    <DetailScreen
      title="Ajukan Koreksi"
      surface="default"
      className="gap-ns-2xl lg:pt-ns-3xl"
      desktopHeader="page"
      desktopTitle={title}
      desktopDescription={description}
      backLabel="Detail Presensi"
      backTo={`/tutor/presensi/status/${session.id}`}
      desktopWidth="wide"
      desktopActions="none"
      footer={
        <Button onClick={form.submit} disabled={form.isSubmitting}>
          {form.isSubmitting ? "Mengirim…" : "Kirim Pengajuan"}
        </Button>
      }
    >
      {errors.changes && (
        <AlertBanner
          status="error"
          title="Belum ada perubahan"
          description={errors.changes}
        />
      )}

      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal lg:hidden">
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {title}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {description}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir koreksi presensi"
        onSubmit={(e) => e.preventDefault()}
        className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-ns-4xl"
      >
        <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
          <FormGroup title="Status sesi *" className={GROUP}>
            <RadioGroup
              aria-label="Status sesi"
              value={values.held}
              onValueChange={(v) => form.setHeld(v as typeof values.held)}
              className="gap-ns-m lg:grid-cols-2 lg:gap-ns-2xl"
            >
              <RadioGroupItem value="ya" label="Terlaksana" />
              <RadioGroupItem value="tidak" label="Tidak terlaksana" />
            </RadioGroup>
          </FormGroup>

          {values.held === "ya" ? (
            <>
              <FormGroup title="Waktu pelaksanaan *" className={GROUP}>
                <div className="grid grid-cols-2 gap-ns-m">
                  <Field>
                    <FieldLabel htmlFor="start">Mulai</FieldLabel>
                    <TimePicker
                      id="start"
                      start="06.00"
                      end="21.00"
                      value={values.start || null}
                      invalid={!!errors.time}
                      onValueChange={(v) => form.setField("start", v ?? "")}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="end">Selesai</FieldLabel>
                    <TimePicker
                      id="end"
                      start="06.00"
                      end="22.00"
                      value={values.end || null}
                      invalid={!!errors.time}
                      onValueChange={(v) => form.setField("end", v ?? "")}
                    />
                  </Field>
                </div>
                {errors.time && <FieldError>{errors.time}</FieldError>}
              </FormGroup>

              <Field>
                <FieldLabel htmlFor="topic" required>
                  Materi pembelajaran
                </FieldLabel>
                <Input
                  id="topic"
                  value={values.topic}
                  aria-invalid={errors.topic ? true : undefined}
                  aria-describedby={errors.topic ? "topic-error" : undefined}
                  onChange={(e) => form.setField("topic", e.target.value)}
                />
                {errors.topic && (
                  <FieldError id="topic-error">{errors.topic}</FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="notes">Catatan pembelajaran</FieldLabel>
                <Textarea
                  id="notes"
                  value={values.notes}
                  maxLength={TEXT_MAX}
                  onChange={(e) => form.setField("notes", e.target.value)}
                />
                <FieldDescription
                  counter={`${values.notes.length}/${TEXT_MAX}`}
                >
                  Opsional. Dapat dibaca wali murid.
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
                value={values.cancelReason}
                maxLength={TEXT_MAX}
                aria-invalid={errors.cancelReason ? true : undefined}
                onChange={(e) => form.setField("cancelReason", e.target.value)}
              />
              {errors.cancelReason && (
                <FieldError>{errors.cancelReason}</FieldError>
              )}
            </Field>
          )}
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
          <Field>
            <FieldLabel htmlFor="reason" required>
              Alasan koreksi
            </FieldLabel>
            <div
              role="group"
              aria-label="Pilihan alasan cepat"
              className="flex flex-wrap gap-ns-xs"
            >
              {CORRECTION_REASONS.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => {
                    const current = form.reason.trim()
                    form.setField(
                      "reason",
                      current ? `${current}. ${text}` : text
                    )
                  }}
                  className="rounded-full border border-grayscale-border-default bg-grayscale-surface-default px-ns-m py-ns-2xs text-caption leading-normal text-grayscale-text-body transition-colors hover:bg-primary-surface-subtitle"
                >
                  {text}
                </button>
              ))}
            </div>
            <Textarea
              id="reason"
              value={form.reason}
              maxLength={TEXT_MAX}
              placeholder="Contoh: Jam selesai salah ketik, sesi berakhir 17.30."
              aria-invalid={errors.reason ? true : undefined}
              aria-describedby={errors.reason ? "reason-error" : "reason-help"}
              onChange={(e) => form.setField("reason", e.target.value)}
            />
            {errors.reason ? (
              <FieldError
                id="reason-error"
                counter={`${form.reason.length}/${TEXT_MAX}`}
              >
                {errors.reason}
              </FieldError>
            ) : (
              <FieldDescription
                id="reason-help"
                counter={`${form.reason.length}/${TEXT_MAX}`}
              >
                Dibaca Pengelola LBB saat meninjau pengajuan.
              </FieldDescription>
            )}
          </Field>

          <AlertBanner
            status="info"
            title="Wali akan memvalidasi ulang"
            description="Bila pengajuan disetujui, data presensi diperbarui dan wali memvalidasinya sekali lagi."
          />
        </div>
      </form>

      <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-2xl lg:flex">
        <Button variant="secondary" onClick={() => form.cancel()}>
          Batal
        </Button>
        <Button onClick={form.submit} disabled={form.isSubmitting}>
          {form.isSubmitting ? "Mengirim…" : "Kirim Pengajuan"}
        </Button>
      </div>
    </DetailScreen>
  )
}

export { CorrectionForm }
