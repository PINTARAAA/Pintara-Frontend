import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
} from "@/components"
import { isNotFoundError, sessionQuery } from "@/features/absensi/api"
import { NotesCard } from "@/features/absensi/components"
import type { AttendanceSession } from "@/types/absensi"
import { useObjectionForm } from "@/features/absensi/hooks"
import { OBJECTION_REASONS, formatSessionTitle } from "@/features/absensi/lib"
import { REASON_MAX } from "@/features/absensi/schemas"
import { useGoBack } from "@/hooks"
import { formatTimeRange } from "@/lib/format"

function AjukanKeberatan() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(sessionQuery(sessionId))

  if (query.data?.status === "belum_divalidasi") {
    return <ObjectionForm session={query.data} />
  }

  return (
    <DetailScreen
      title="Ajukan Keberatan"
      desktopHeader="page"
      backLabel="Detail Sesi"
      desktopWidth="wide"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat sesi…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Sesi gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError ? "Sesi tidak ditemukan" : "Sesi sudah divalidasi"
          }
          description="Keberatan hanya bisa diajukan untuk sesi yang belum divalidasi."
          action={{
            label: "Kembali ke Absensi",
            onClick: () => navigate("/wali/absensi", { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function ObjectionForm({ session }: { session: AttendanceSession }) {
  const goBack = useGoBack()
  const { form, reason, submit, onSubmit } = useObjectionForm(session.id)
  const { errors } = form.formState

  const counter = `${reason.length}/${REASON_MAX}`

  const actions = (
    <>
      <Button variant="secondary" onClick={() => goBack()}>
        Batal
      </Button>
      <Button onClick={onSubmit} disabled={submit.isPending}>
        {submit.isPending ? "Mengirim…" : "Kirim Keberatan"}
      </Button>
    </>
  )

  return (
    <DetailScreen
      title="Ajukan Keberatan"
      surface="default"
      desktopHeader="page"
      backLabel="Detail Sesi"
      desktopWidth="wide"
      desktopActions="none"
      className="gap-ns-2xl lg:pt-ns-3xl"
      footer={actions}
    >
      <div className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-ns-xl lg:gap-y-ns-l xl:grid-cols-[minmax(0,1fr)_26rem] xl:gap-x-ns-4xl">
        <aside className="order-first flex flex-col gap-ns-l lg:sticky lg:top-ns-l lg:order-last">
          <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
            <p className="text-subtitle font-bold text-grayscale-text-title">
              {formatSessionTitle(session.subject, session.start)}
            </p>
            <p className="text-caption text-grayscale-text-caption">
              {formatTimeRange(session.start, session.end)} bersama{" "}
              {session.tutor.name}, kehadiran tutor: {session.tutorAttendance}
            </p>
          </div>

          <NotesCard session={session} title="Catatan & dokumentasi tutor" />

          <div className="hidden flex-col gap-ns-s lg:flex">
            <h2 className="text-subtitle leading-normal font-bold text-grayscale-text-title">
              Setelah keberatan dikirim
            </h2>
            <ol className="flex list-decimal flex-col gap-ns-xs pl-ns-l text-subtitle leading-normal text-grayscale-text-caption marker:text-grayscale-text-caption">
              <li>Pengelola LBB meninjau keberatan dan alasan Anda.</li>
              <li>
                Presensi sesi ini diverifikasi setelah keberatan ditinjau.
              </li>
              <li>Anda dikabari setelah peninjauan selesai.</li>
            </ol>
          </div>
        </aside>

        <div className="flex flex-col gap-ns-l">
          <p className="text-subtitle leading-normal text-grayscale-text-body">
            Jelaskan bagian data kehadiran yang tidak sesuai.
          </p>

          <form
            noValidate
            aria-label="Formulir keberatan presensi"
            onSubmit={(e) => e.preventDefault()}
          >
            <Field>
              <FieldLabel htmlFor="reason" required>
                Alasan keberatan
              </FieldLabel>
              <div
                role="group"
                aria-label="Pilihan alasan cepat"
                className="flex flex-wrap gap-ns-xs"
              >
                {OBJECTION_REASONS.map((text) => (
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
              <Textarea
                id="reason"
                maxLength={REASON_MAX}
                className="lg:min-h-44"
                placeholder="Contoh: tutor datang terlambat 30 menit"
                aria-invalid={errors.reason ? true : undefined}
                aria-describedby={errors.reason ? "reason-error" : undefined}
                {...form.register("reason")}
              />
              {errors.reason ? (
                <FieldError id="reason-error" counter={counter}>
                  {errors.reason.message}
                </FieldError>
              ) : (
                <FieldDescription counter={counter}>
                  Wajib diisi. Tulis sejelas mungkin.
                </FieldDescription>
              )}
            </Field>
          </form>

          <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-l lg:flex">
            {actions}
          </div>
        </div>
      </div>
    </DetailScreen>
  )
}

export { AjukanKeberatan }
