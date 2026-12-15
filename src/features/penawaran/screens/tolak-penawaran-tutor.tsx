import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  RESULT_BUTTON_DESKTOP,
  AlertBanner,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
  Textarea,
} from "@/components"
import { tutorOfferQuery } from "@/features/penawaran/api"
import { useTutorDeclineForm } from "@/features/penawaran/hooks"
import { NOTE_MAX } from "@/features/penawaran/schemas"
import { ResultOfferCard } from "@/features/penawaran/components"
import { PENAWARAN_TUTOR } from "@/features/penawaran/screens/penawaran-tutor"
import { isNotFoundError } from "@/features/verifikasi/api"
import { getErrorMessage } from "@/lib/api"
import { firstName } from "@/lib/format"
import type { Offer } from "@/types/penawaran"
import { DECLINE_REASONS } from "@/features/penawaran/lib"

function TolakPenawaranTutor() {
  const { offerId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorOfferQuery(offerId))
  const [sent, setSent] = React.useState<Offer | null>(null)

  if (sent) {
    return <DeclinedResult offer={sent} />
  }
  if (query.data?.status === "menunggu_konfirmasi") {
    return <DeclineFormScreen offer={query.data} onSent={setSent} />
  }

  return (
    <DetailScreen
      title="Tolak Penawaran"
      backLabel="Detail Penawaran"
      backTo={`${PENAWARAN_TUTOR}/${offerId}`}
      desktopHeader="page"
      desktopWidth="form"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat penawaran…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Penawaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError
              ? "Penawaran tidak ditemukan"
              : "Penawaran sudah dijawab"
          }
          description="Penolakan hanya bisa dikirim untuk penawaran yang masih menunggu jawaban Anda."
          action={{
            label: "Kembali ke Penawaran",
            onClick: () => navigate(PENAWARAN_TUTOR, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function DeclineFormScreen({
  offer,
  onSent,
}: {
  offer: Offer
  onSent: (offer: Offer) => void
}) {
  const { form, note, reason, send, goBack } = useTutorDeclineForm(
    offer.id,
    `${PENAWARAN_TUTOR}/${offer.id}`,
    onSent
  )
  const { errors } = form.formState

  return (
    <DetailScreen
      title="Tolak Penawaran"
      backLabel="Detail Penawaran"
      backTo={`${PENAWARAN_TUTOR}/${offer.id}`}
      desktopHeader="page"
      desktopWidth="form"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button variant="secondary" onClick={() => goBack()}>
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={form.handleSubmit((values) => send.mutate(values))}
            disabled={send.isPending}
          >
            {send.isPending ? "Mengirim…" : "Kirim Penolakan"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {offer.student.name} · {offer.student.grade} {offer.student.level}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {offer.subjects.join(", ")} · {offer.schedule}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir penolakan penawaran"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-ns-2xl"
      >
        <fieldset
          className="flex flex-col gap-ns-m"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={errors.reason ? "reason-error" : undefined}
        >
          <legend className="mb-ns-m text-body leading-normal font-bold text-grayscale-text-title">
            Alasan menolak{" "}
            <span className="text-grayscale-text-negative">*</span>
          </legend>
          <Controller
            control={form.control}
            name="reason"
            render={({ field }) => (
              <RadioGroup
                value={field.value ?? null}
                onValueChange={(v) => field.onChange(v)}
                onBlur={field.onBlur}
                className="gap-0 *:min-h-12 lg:grid-cols-2 lg:gap-x-ns-2xl lg:*:min-h-8"
              >
                {DECLINE_REASONS.map((r) => (
                  <RadioGroupItem
                    key={r.value}
                    value={r.value}
                    label={r.label}
                  />
                ))}
              </RadioGroup>
            )}
          />
          {errors.reason && (
            <FieldError id="reason-error">{errors.reason.message}</FieldError>
          )}
        </fieldset>

        <Field>
          <FieldLabel htmlFor="note" required={reason === "lainnya"}>
            Catatan
          </FieldLabel>
          <Textarea
            id="note"
            maxLength={NOTE_MAX}
            placeholder="Contoh: Senin dan Kamis malam saya sudah ada jadwal les lain."
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={errors.note ? "note-error" : "note-help"}
            {...form.register("note")}
          />
          {errors.note ? (
            <FieldError id="note-error" counter={`${note.length}/${NOTE_MAX}`}>
              {errors.note.message}
            </FieldError>
          ) : (
            <FieldDescription
              id="note-help"
              counter={`${note.length}/${NOTE_MAX}`}
            >
              {reason === "lainnya"
                ? "Wajib diisi untuk alasan Lainnya."
                : "Opsional. Membantu pengelola mencarikan tutor lain."}
            </FieldDescription>
          )}
        </Field>
      </form>

      <AlertBanner
        status="info"
        title="Jawaban tidak bisa diubah"
        description={`Pengelola akan diberi tahu dan mencarikan tutor lain untuk ${firstName(offer.student.name)}.`}
      />
    </DetailScreen>
  )
}

function DeclinedResult({ offer }: { offer: Offer }) {
  const navigate = useNavigate()
  return (
    <ResultScreen
      pageTitle="Penawaran"
      status="warning"
      title="Penolakan terkirim"
      description={`Terima kasih sudah menjawab. Pengelola akan mencarikan tutor lain untuk ${firstName(offer.student.name)}.`}
      footer={
        <>
          <Button
            size="lg"
            className={RESULT_BUTTON_DESKTOP}
            onClick={() => navigate("/tutor", { replace: true })}
          >
            Kembali ke Beranda
          </Button>
          <Button
            variant="tertiary"
            onClick={() => navigate(PENAWARAN_TUTOR, { replace: true })}
          >
            Kembali ke Penawaran
          </Button>
        </>
      }
    >
      <ResultOfferCard offer={offer} perspective="tutor" />
    </ResultScreen>
  )
}

export { TolakPenawaranTutor }
