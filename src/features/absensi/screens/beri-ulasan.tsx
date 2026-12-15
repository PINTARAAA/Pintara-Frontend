import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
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
  Rating,
  Textarea,
} from "@/components"
import { isNotFoundError, sessionQuery } from "@/features/absensi/api"
import { useReviewForm } from "@/features/absensi/hooks"
import type { AttendanceSession } from "@/types/absensi"
import {
  formatSessionTitle,
  RATING_LABELS,
  REVIEW_PHRASES,
} from "@/features/absensi/lib"
import { InitialsAvatar } from "@/features/dashboard/components"
import { formatTimeRange } from "@/lib/format"

const COMMENT_MAX = 500

function BeriUlasan() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(sessionQuery(sessionId))
  const session = query.data

  if (session?.status === "sudah_divalidasi" && !session.review) {
    return <ReviewForm session={session} />
  }

  return (
    <DetailScreen
      title="Beri Ulasan"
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
            query.isError
              ? "Sesi tidak ditemukan"
              : session?.review
                ? "Ulasan sudah dikirim"
                : "Sesi belum divalidasi"
          }
          description="Ulasan bisa diberikan satu kali setelah kehadiran disetujui."
          action={{
            label: "Kembali ke Absensi",
            onClick: () => navigate("/wali/absensi", { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function ReviewForm({ session }: { session: AttendanceSession }) {
  const navigate = useNavigate()
  const {
    rating,
    comment,
    setComment,
    ratingError,
    chooseRating,
    submit,
    handleSubmit,
  } = useReviewForm(session.id)

  const day = format(session.start, "d MMM", { locale: localeId })

  const actions = (
    <>
      <Button
        variant="tertiary"
        onClick={() => navigate("/wali/absensi", { replace: true })}
      >
        Lewati
      </Button>
      <Button onClick={handleSubmit} disabled={submit.isPending}>
        {submit.isPending ? "Mengirim…" : "Kirim Ulasan"}
      </Button>
    </>
  )

  return (
    <DetailScreen
      title="Beri Ulasan"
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
          <AlertBanner
            status="success"
            title="Kehadiran disetujui"
            description={`Terima kasih. Sesi ${session.subject} ${day} telah divalidasi.`}
          />
          <dl className="hidden gap-ns-m rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal lg:grid lg:grid-cols-2">
            <div className="col-span-2 flex flex-col gap-ns-2xs">
              <dt className="text-caption text-grayscale-text-caption">Sesi</dt>
              <dd className="text-subtitle font-bold text-grayscale-text-title">
                {formatSessionTitle(session.subject, session.start)}
              </dd>
            </div>
            <div className="flex flex-col gap-ns-2xs">
              <dt className="text-caption text-grayscale-text-caption">
                Waktu
              </dt>
              <dd className="text-subtitle font-bold text-grayscale-text-title">
                {formatTimeRange(session.start, session.end)}
              </dd>
            </div>
            <div className="flex flex-col gap-ns-2xs">
              <dt className="text-caption text-grayscale-text-caption">
                Tutor
              </dt>
              <dd className="text-subtitle font-bold text-grayscale-text-title">
                {session.tutor.name}
              </dd>
            </div>
            <div className="col-span-2 flex flex-col gap-ns-2xs">
              <dt className="text-caption text-grayscale-text-caption">
                Materi
              </dt>
              <dd className="text-subtitle font-bold text-grayscale-text-title">
                {session.topic}
              </dd>
            </div>
          </dl>
        </aside>

        <div className="flex flex-col gap-ns-2xl lg:gap-ns-l">
          <div className="flex flex-col items-center gap-ns-s text-center leading-normal lg:items-start lg:text-left">
            <InitialsAvatar
              initials={session.tutor.initials}
              src={session.tutor.avatarUrl}
              className="size-16 text-body"
            />
            <h2 className="text-body font-bold text-grayscale-text-title">
              Bagaimana sesi bersama {session.tutor.name}?
            </h2>
            <p className="text-caption text-grayscale-text-caption lg:hidden">
              {formatSessionTitle(session.subject, session.start)}
            </p>
            <Rating
              value={rating}
              onValueChange={chooseRating}
              labels={RATING_LABELS}
              invalid={ratingError}
              aria-label="Rating sesi"
              aria-describedby={ratingError ? "rating-error" : undefined}
            />
            {rating > 0 ? (
              <p
                aria-live="polite"
                className="text-subtitle font-bold text-grayscale-text-title"
              >
                {RATING_LABELS[rating - 1]}
              </p>
            ) : ratingError ? (
              <FieldError id="rating-error" className="lg:text-left">
                Pilih rating terlebih dahulu.
              </FieldError>
            ) : (
              <p className="text-caption text-grayscale-text-caption">
                Ketuk bintang untuk memberi nilai.
              </p>
            )}
          </div>

          <Field>
            <FieldLabel htmlFor="comment">Ulasan</FieldLabel>
            <div
              role="group"
              aria-label="Pilihan ulasan cepat"
              className="flex flex-wrap gap-ns-xs"
            >
              {REVIEW_PHRASES.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => {
                    const current = comment.trim()
                    setComment(current ? `${current}. ${text}` : text)
                  }}
                  className="rounded-full border border-grayscale-border-default bg-grayscale-surface-default px-ns-m py-ns-2xs text-caption leading-normal text-grayscale-text-body transition-colors hover:bg-primary-surface-subtitle"
                >
                  {text}
                </button>
              ))}
            </div>
            <Textarea
              id="comment"
              maxLength={COMMENT_MAX}
              className="lg:min-h-44"
              placeholder="Ceritakan pengalaman belajar dengan tutor"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <FieldDescription counter={`${comment.length}/${COMMENT_MAX}`}>
              Opsional. Ulasan membantu LBB menjaga kualitas tutor.
            </FieldDescription>
          </Field>

          <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-l lg:flex">
            {actions}
          </div>
        </div>
      </div>
    </DetailScreen>
  )
}

export { BeriUlasan }
