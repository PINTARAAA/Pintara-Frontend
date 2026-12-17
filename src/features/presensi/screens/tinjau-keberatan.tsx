import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate, useParams } from "react-router"

import {
  AttachmentPreview,
  DetailScreen,
  StatusBadge,
  Button,
  Card,
  CardTitle,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
  TimePicker,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import { isNotFoundError, objectionQuery } from "@/features/presensi/api"
import { useObjectionReviewForm } from "@/features/presensi/hooks"
import type { TutorSession } from "@/types/presensi"

import { formatLongDate } from "@/features/presensi/lib"
import { resolveFileUrl } from "@/lib/api"
import { formatTimeRange } from "@/lib/format"

const BACK = "/pengelola/presensi"
const NOTE_MAX = 500
const stamp = (date: Date) => format(date, "d MMM, HH.mm", { locale: localeId })

function TinjauKeberatan() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(objectionQuery(sessionId))
  const session = query.data

  if (session?.record?.validation === "keberatan") {
    return <ReviewForm session={session} />
  }

  return (
    <DetailScreen
      title="Tinjau Keberatan"
      backLabel="Verifikasi Presensi"
      backTo="/pengelola/presensi"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat keberatan…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Keberatan gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError
              ? "Presensi tidak ditemukan"
              : "Keberatan sudah ditinjau"
          }
          description={
            query.isError
              ? "Sesi ini mungkin sudah tidak tersedia."
              : "Presensi ini sudah kembali ke daftar siap diverifikasi."
          }
          action={{
            label: "Kembali ke Verifikasi Presensi",
            onClick: () => navigate(BACK, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function ReviewForm({ session }: { session: TutorSession }) {
  const record = session.record!
  const {
    start,
    end,
    note,
    errors,
    tutor,
    tutorStart,
    tutorEnd,
    save,
    submit,
    changeStart,
    changeEnd,
    changeNote,
  } = useObjectionReviewForm(session, BACK)

  return (
    <DetailScreen
      title="Tinjau Keberatan"
      backLabel="Verifikasi Presensi"
      backTo="/pengelola/presensi"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => submit(false)}
            disabled={save.isPending}
          >
            Sesuai Tutor
          </Button>
          <Button onClick={() => submit(true)} disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : "Simpan Koreksi"}
          </Button>
        </>
      }
    >
      <Card size="compact" className="gap-ns-l">
        <div className="flex flex-col items-start gap-ns-s">
          <CardTitle>
            {session.subject}, {session.student.name}
            {tutor && ` dan ${tutor}`}
          </CardTitle>
          <p className="text-caption leading-normal text-grayscale-text-caption">
            {formatLongDate(session.start)}, jadwal{" "}
            {formatTimeRange(session.start, session.end)}
          </p>
          <StatusBadge category="presensi" status="keberatan" />
        </div>

        <CardSectionDivider />

        <div className="@container">
          <div className="grid gap-ns-l @3xl:grid-cols-2 @3xl:gap-ns-3xl">
            <div className="flex flex-col gap-ns-l">
              <CardSection
                title="Keberatan wali"
                description={`${session.student.parentSalutation} ${session.student.parentName}${
                  record.objection ? `, ${stamp(record.objection.at)}` : ""
                }`}
              >
                <p className="text-subtitle leading-normal text-grayscale-text-body">
                  “{record.objection?.reason}”
                </p>
              </CardSection>

              <CardSectionDivider />

              <CardSection
                title="Data dari tutor"
                description={`Diisi ${tutor ?? "tutor"}, ${stamp(record.submittedAt)}`}
              >
                <dl className="flex flex-col gap-ns-m">
                  <SummaryRow label="Waktu" labelClassName="w-[104px]">
                    {tutorStart}–{tutorEnd}
                  </SummaryRow>
                  {record.topic && (
                    <SummaryRow label="Materi" labelClassName="w-[104px]">
                      {record.topic}
                    </SummaryRow>
                  )}
                  {record.notes && (
                    <SummaryRow label="Catatan" labelClassName="w-[104px]">
                      {record.notes}
                    </SummaryRow>
                  )}
                  <SummaryRow label="Dokumentasi" labelClassName="w-[104px]">
                    {record.attachment ? (
                      <AttachmentPreview
                        name={record.attachment.name}
                        src={
                          record.attachment.url
                            ? resolveFileUrl(record.attachment.url)
                            : null
                        }
                      />
                    ) : (
                      "Tidak ada"
                    )}
                  </SummaryRow>
                </dl>
              </CardSection>

              <CardSectionDivider />

              <CardSection
                title="Klarifikasi tutor"
                description={
                  record.clarification
                    ? stamp(record.clarification.submittedAt)
                    : "Tutor belum mengirim klarifikasi."
                }
              >
                {record.clarification && (
                  <p className="text-subtitle leading-normal whitespace-pre-wrap text-grayscale-text-body">
                    “{record.clarification.message}”
                  </p>
                )}
              </CardSection>
            </div>

            <form
              noValidate
              aria-label="Formulir tinjauan keberatan"
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col gap-ns-l border-t border-grayscale-border-default pt-ns-l @3xl:border-t-0 @3xl:border-l @3xl:border-grayscale-border-default @3xl:pt-0 @3xl:pl-ns-3xl"
            >
              <CardSection title="Koreksi waktu pelaksanaan">
                <fieldset
                  className="flex flex-col gap-ns-s"
                  aria-describedby={errors.time ? "time-error" : undefined}
                >
                  <div className="grid grid-cols-2 gap-ns-m">
                    <Field>
                      <FieldLabel htmlFor="koreksi-mulai">Mulai</FieldLabel>
                      <TimePicker
                        id="koreksi-mulai"
                        start="07.00"
                        end="21.00"
                        value={start}
                        onValueChange={changeStart}
                        invalid={!!errors.time}
                        helper={null}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="koreksi-selesai">Selesai</FieldLabel>
                      <TimePicker
                        id="koreksi-selesai"
                        start="07.15"
                        end="22.00"
                        value={end}
                        onValueChange={changeEnd}
                        invalid={!!errors.time}
                        helper={null}
                      />
                    </Field>
                  </div>
                  {errors.time ? (
                    <FieldError id="time-error">{errors.time}</FieldError>
                  ) : (
                    <FieldDescription>
                      Ketik 4 angka, mis. 0905 jadi 09.05.
                    </FieldDescription>
                  )}
                </fieldset>
              </CardSection>

              <Field>
                <FieldLabel htmlFor="koreksi-catatan" required>
                  Catatan koreksi
                </FieldLabel>
                <Textarea
                  id="koreksi-catatan"
                  maxLength={NOTE_MAX}
                  value={note}
                  onChange={(e) => changeNote(e.target.value)}
                  placeholder={`Contoh: Sudah dikonfirmasi dengan ${tutor ?? "tutor"}…`}
                  aria-invalid={errors.note ? true : undefined}
                  aria-describedby={errors.note ? "note-error" : "note-help"}
                />
                {errors.note ? (
                  <FieldError
                    id="note-error"
                    counter={`${note.length}/${NOTE_MAX}`}
                  >
                    {errors.note}
                  </FieldError>
                ) : (
                  <FieldDescription
                    id="note-help"
                    counter={`${note.length}/${NOTE_MAX}`}
                  >
                    Dikirim ke tutor dan wali sebagai hasil peninjauan.
                  </FieldDescription>
                )}
              </Field>
            </form>
          </div>
        </div>
      </Card>
    </DetailScreen>
  )
}

export { TinjauKeberatan }
