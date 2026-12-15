import {
  AlertBanner,
  Button,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FileUpload,
  Input,
  RadioGroup,
  RadioGroupItem,
  Textarea,
  TimePicker,
} from "@/components"
import { FormGroup } from "@/features/pendaftaran/components"
import { DOC_ACCEPT } from "@/features/presensi/api"
import { useAttendanceForm } from "@/features/presensi/hooks"
import { CANCEL_REASONS, formatLongDate } from "@/features/presensi/lib"
import { useGoBack } from "@/hooks"
import { formatTimeRange } from "@/lib/format"
import type { TutorSession } from "@/types/presensi"

const NOTES_MAX = 500
const GROUP = "gap-ns-m lg:border-t-0 lg:pt-0"
const RADIOS = "gap-ns-m lg:grid-cols-2 lg:gap-ns-2xl"

function AttendanceForm({
  session,
  onSaved,
}: {
  session: TutorSession
  onSaved: (session: TutorSession) => void
}) {
  const goBack = useGoBack()
  const form = useAttendanceForm(session, onSaved)
  const { values, errors, upload } = form
  const title = `${session.subject}, ${session.student.name}`
  const description = `${formatLongDate(session.start)}, jadwal ${formatTimeRange(session.start, session.end)}`

  return (
    <DetailScreen
      title="Isi Presensi"
      surface="default"
      className="gap-ns-2xl lg:pt-ns-3xl"
      onBack={() => goBack()}
      desktopHeader="page"
      desktopTitle={title}
      desktopDescription={description}
      backLabel="Presensi"
      backTo="/tutor/presensi"
      desktopWidth="wide"
      desktopActions="none"
      footer={
        <Button onClick={form.submit} disabled={form.isSubmitting}>
          {form.isSubmitting ? "Menyimpan…" : "Simpan Presensi"}
        </Button>
      }
    >
      {form.attempted && form.errorCount > 0 && (
        <AlertBanner
          status="error"
          title="Presensi belum bisa disimpan"
          description={`Periksa ${form.errorCount} isian yang ditandai merah. Isian lain tetap tersimpan.`}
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
        aria-label="Formulir presensi"
        onSubmit={(e) => e.preventDefault()}
        className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-ns-4xl"
      >
        <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
          <FormGroup title="Status sesi *" className={GROUP}>
            <RadioGroup
              aria-label="Status sesi"
              value={values.held}
              onValueChange={(v) => form.setHeld(v as typeof values.held)}
              className={RADIOS}
            >
              <RadioGroupItem value="ya" label="Terlaksana" />
              <RadioGroupItem value="tidak" label="Tidak terlaksana" />
            </RadioGroup>
          </FormGroup>

          {values.held === "ya" && (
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
                  placeholder="Contoh: Getaran dan gelombang"
                  value={values.topic}
                  aria-invalid={errors.topic ? true : undefined}
                  aria-describedby={errors.topic ? "topic-error" : undefined}
                  onChange={(e) => form.setField("topic", e.target.value)}
                />
                {errors.topic && (
                  <FieldError id="topic-error">{errors.topic}</FieldError>
                )}
              </Field>
            </>
          )}
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
          {values.held === "ya" ? (
            <>
              <Field>
                <FieldLabel htmlFor="notes">Catatan pembelajaran</FieldLabel>
                <Textarea
                  id="notes"
                  maxLength={NOTES_MAX}
                  placeholder="Contoh: perkembangan siswa dan latihan berikutnya"
                  value={values.notes}
                  onChange={(e) => form.setField("notes", e.target.value)}
                />
                <FieldDescription
                  counter={`${values.notes.length}/${NOTES_MAX}`}
                >
                  Opsional. Dapat dibaca wali murid.
                </FieldDescription>
              </Field>

              <FileUpload
                id="documentation"
                label="Dokumentasi sesi"
                required
                accept={DOC_ACCEPT}
                helper="JPG, PNG, atau PDF, maks. 5 MB"
                file={upload.state.file}
                status={upload.state.status}
                progress={upload.state.progress}
                error={
                  upload.state.status === "error"
                    ? upload.state.error
                    : errors.file
                }
                onSelect={upload.select}
                onRemove={upload.remove}
              />
            </>
          ) : (
            <>
              <Field>
                <FieldLabel htmlFor="reason" required>
                  Alasan tidak terlaksana
                </FieldLabel>
                <div
                  role="group"
                  aria-label="Pilihan alasan cepat"
                  className="flex flex-wrap gap-ns-xs"
                >
                  {CANCEL_REASONS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => {
                        const current = values.cancelReason.trim()
                        form.setField(
                          "cancelReason",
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
                  maxLength={NOTES_MAX}
                  placeholder="Contoh: siswa sakit, wali membatalkan pukul 14.00"
                  value={values.cancelReason}
                  aria-invalid={errors.cancelReason ? true : undefined}
                  aria-describedby={
                    errors.cancelReason ? "reason-error" : undefined
                  }
                  onChange={(e) =>
                    form.setField("cancelReason", e.target.value)
                  }
                />
                {errors.cancelReason ? (
                  <FieldError
                    id="reason-error"
                    counter={`${values.cancelReason.length}/${NOTES_MAX}`}
                  >
                    {errors.cancelReason}
                  </FieldError>
                ) : (
                  <FieldDescription
                    counter={`${values.cancelReason.length}/${NOTES_MAX}`}
                  >
                    Wajib diisi agar Pengelola LBB dapat menindaklanjuti.
                  </FieldDescription>
                )}
              </Field>
              <AlertBanner
                status="info"
                title="Tidak dihitung dalam rekap honor"
                description="Sesi yang tidak terlaksana tercatat di riwayat, tetapi tidak masuk perhitungan honor."
              />
            </>
          )}
        </div>
      </form>

      <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-2xl lg:flex">
        <Button variant="secondary" onClick={() => goBack()}>
          Batal
        </Button>
        <Button onClick={form.submit} disabled={form.isSubmitting}>
          {form.isSubmitting ? "Menyimpan…" : "Simpan Presensi"}
        </Button>
      </div>
    </DetailScreen>
  )
}

export { AttendanceForm }
